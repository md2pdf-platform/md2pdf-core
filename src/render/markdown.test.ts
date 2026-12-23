import { describe, expect, it } from 'vitest';
import { fromHtml } from 'hast-util-from-html';
import { visit } from 'unist-util-visit';
import type { Element, Root, RootContent } from 'hast';
import { renderMarkdown } from './markdown';

/**
 * Parses an HTML fragment into a hast tree for assertions.
 *
 * @param html fragment markup.
 * @returns hast root.
 */
function parse(html: string): Root {
  return fromHtml(`<div>${html}</div>`, { fragment: true });
}

/**
 * Collects every element matching a predicate.
 *
 * @param root tree to search.
 * @param predicate element matcher.
 * @returns matching elements in document order.
 */
function findAll(
  root: Root | Element,
  predicate: (el: Element) => boolean,
): Element[] {
  const out: Element[] = [];
  visit(root, 'element', (node) => {
    if (predicate(node)) out.push(node);
  });
  return out;
}

/**
 * Returns all elements with a given tag name.
 *
 * @param root tree to search.
 * @param tagName tag to match.
 * @returns matching elements.
 */
function byTag(root: Root | Element, tagName: string): Element[] {
  return findAll(root, (el) => el.tagName === tagName);
}

/**
 * Returns all elements carrying a CSS class.
 *
 * @param root tree to search.
 * @param className class token to match.
 * @returns matching elements.
 */
function byClass(root: Root | Element, className: string): Element[] {
  return findAll(root, (el) => {
    const cn = el.properties?.className;
    const list = Array.isArray(cn) ? cn : [cn];
    return list.some((c) => String(c).split(/\s+/).includes(className));
  });
}

/**
 * Concatenates all text inside a subtree.
 *
 * @param node subtree root.
 * @returns text content.
 */
function textOf(node: Root | RootContent | Element): string {
  if (node.type === 'text') return node.value;
  if ('children' in node) {
    return node.children.map((c) => textOf(c as RootContent)).join('');
  }
  return '';
}

/**
 * Reads a hast property by its serialized attribute name.
 *
 * @param el element.
 * @param attr attribute name as it appears in HTML.
 * @returns the property value, or undefined.
 */
function attr(el: Element, attr: string): unknown {
  const key = attr.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  return el.properties?.[key];
}

describe('renderMarkdown', () => {
  it('renders GFM tables, task lists and strikethrough', async () => {
    const { html } = await renderMarkdown(
      '| a |\n| - |\n| 1 |\n\n- [x] done\n\n~~gone~~',
    );
    const tree = parse(html);
    expect(byTag(tree, 'table')).toHaveLength(1);
    const checkboxes = findAll(
      tree,
      (el) => el.tagName === 'input' && attr(el, 'type') === 'checkbox',
    );
    expect(checkboxes.length).toBeGreaterThan(0);
    const dels = byTag(tree, 'del');
    expect(dels.map(textOf)).toContain('gone');
  });

  it('autolinks bare URLs and renders footnotes', async () => {
    const { html } = await renderMarkdown(
      'visit https://example.com now\n\nnote[^a]\n\n[^a]: footnote body',
    );
    const tree = parse(html);
    const links = findAll(
      tree,
      (el) => el.tagName === 'a' && attr(el, 'href') === 'https://example.com',
    );
    expect(links).toHaveLength(1);
    expect(byClass(tree, 'footnotes')).toHaveLength(1);
  });

  it('renders GitHub alerts', async () => {
    const { html } = await renderMarkdown('> [!NOTE]\n> remember this');
    expect(byClass(parse(html), 'markdown-alert')).toHaveLength(1);
  });

  it('renders inline and display math via KaTeX', async () => {
    const { html } = await renderMarkdown('inline $x^2$ and\n\n$$y = mx + b$$');
    expect(byClass(parse(html), 'katex').length).toBeGreaterThan(0);
  });

  it('renders ==mark==, ~sub~ and ^sup^', async () => {
    const { html } = await renderMarkdown('==hi== H~2~O x^2^');
    const tree = parse(html);
    expect(byTag(tree, 'mark').map(textOf)).toContain('hi');
    expect(byTag(tree, 'sub').map(textOf)).toContain('2');
    expect(byTag(tree, 'sup').map(textOf)).toContain('2');
  });

  it('does not corrupt prose that merely resembles sub/sup markers', async () => {
    const { html } = await renderMarkdown(
      'x^2 + y^2 and ~/.config plus ~/.bashrc',
    );
    const tree = parse(html);
    expect(byTag(tree, 'sup')).toHaveLength(0);
    expect(byTag(tree, 'sub')).toHaveLength(0);
  });

  it('keeps ~~double tilde~~ as strikethrough, not subscript', async () => {
    const { html } = await renderMarkdown('~~del~~');
    const tree = parse(html);
    expect(byTag(tree, 'del').map(textOf)).toContain('del');
    expect(byTag(tree, 'sub')).toHaveLength(0);
  });

  it('renders emoji shortcodes', async () => {
    const { html } = await renderMarkdown(':rocket:');
    expect(textOf(parse(html))).toContain('🚀');
  });

  it('renders definition lists', async () => {
    const { html } = await renderMarkdown('Term\n:   definition text');
    const tree = parse(html);
    expect(byTag(tree, 'dl')).toHaveLength(1);
    expect(byTag(tree, 'dt').map(textOf)).toContain('Term');
    expect(byTag(tree, 'dd').map(textOf).join('')).toContain('definition');
  });

  it('maps :::note containers to styled divs', async () => {
    const { html } = await renderMarkdown(':::note[Custom]\nbody\n:::');
    const tree = parse(html);
    const el = byClass(tree, 'directive--note')[0];
    expect(el).toBeDefined();
    expect(textOf(el)).toContain('body');
    const title = byClass(tree, 'directive-title')[0];
    expect(title && textOf(title)).toBe('Custom');
  });

  it('turns \\newpage into a page-break element', async () => {
    const { html } = await renderMarkdown('before\n\n\\newpage\n\nafter');
    expect(byClass(parse(html), 'page-break')).toHaveLength(1);
  });

  it('replaces [TOC] with a linked table of contents', async () => {
    const { html } = await renderMarkdown('[TOC]\n\n## Alpha\n\n## Beta');
    const tree = parse(html);
    const toc = byClass(tree, 'inline-toc')[0];
    expect(toc).toBeDefined();
    const links = findAll(toc as Element, (el) => el.tagName === 'a');
    const hrefs = links.map((a) => attr(a, 'href'));
    expect(hrefs).toContain('#alpha');
    expect(hrefs).toContain('#beta');
    expect(byClass(tree, 'inline-toc__title').map(textOf)).toContain(
      'Contents',
    );
  });

  it('renders a custom TOC title from [TOC "Title"]', async () => {
    const { html } = await renderMarkdown('[TOC "My index"]\n\n## Alpha');
    expect(byClass(parse(html), 'inline-toc__title').map(textOf)).toContain(
      'My index',
    );
  });

  it('renders GitHub-cased alert titles and quoted custom titles', async () => {
    const { html } = await renderMarkdown(
      '> [!CAUTION]\n> risky\n\n> [!NOTE "Read me"]\n> body',
    );
    const titles = byClass(parse(html), 'markdown-alert-title').map(textOf);
    expect(titles).toContain('Caution');
    expect(titles).toContain('Read me');
  });

  it('renders an svg footnote backref instead of the emoji glyph', async () => {
    const { html } = await renderMarkdown('note[^a]\n\n[^a]: body');
    const tree = parse(html);
    const backrefs = byClass(tree, 'data-footnote-backref');
    expect(backrefs.length).toBeGreaterThan(0);
    expect(byClass(tree, 'footnote-back-icon').length).toBeGreaterThan(0);
    expect(textOf(tree)).not.toContain('↩');
  });

  it('stamps data-source-line on block elements by default', async () => {
    const { html } = await renderMarkdown('# Title\n\npara\n\n## Sub');
    const tree = parse(html);
    const h1 = byTag(tree, 'h1')[0];
    const h2 = byTag(tree, 'h2')[0];
    expect(attr(h1, 'data-source-line')).toBe('1');
    expect(attr(h2, 'data-source-line')).toBe('5');
  });

  it('omits data-source-line when sourceLine is false', async () => {
    const { html } = await renderMarkdown('# Title\n\npara', {
      sourceLine: false,
    });
    expect(html).not.toContain('data-source-line');
  });

  it('strips front matter from the rendered output', async () => {
    const { html } = await renderMarkdown('---\ntitle: Doc\n---\n\nBody');
    expect(textOf(parse(html))).toContain('Body');
    expect(html).not.toContain('title: Doc');
    expect(html).not.toContain('---');
  });

  it('renders raw HTML and smart punctuation', async () => {
    const { html } = await renderMarkdown(
      '<span class="custom">x</span> and "quotes"',
    );
    const tree = parse(html);
    const span = findAll(
      tree,
      (el) =>
        el.tagName === 'span' && byClass(el as Element, 'custom').length > 0,
    );
    // byClass works on roots; query the span directly instead.
    const custom = findAll(tree, (el) => {
      const cn = el.properties?.className;
      return (
        el.tagName === 'span' && Array.isArray(cn) && cn.includes('custom')
      );
    });
    expect(custom.length + span.length).toBeGreaterThan(0);
    expect(textOf(tree)).toContain('“');
  });

  it('adds slug ids to headings', async () => {
    const { html } = await renderMarkdown('## Hello World');
    const h2 = byTag(parse(html), 'h2')[0];
    expect(attr(h2, 'id')).toBe('hello-world');
  });

  it('renders mermaid fences to inline svg', async () => {
    const { html, diagnostics } = await renderMarkdown(
      '```mermaid\nflowchart LR\n  a --> b\n```',
    );
    const tree = parse(html);
    const wrapper = byClass(tree, 'mermaid').find((el) => el.tagName === 'div');
    expect(wrapper).toBeDefined();
    expect(byTag(wrapper as Element, 'svg').length).toBeGreaterThan(0);
    expect(diagnostics).toHaveLength(0);
  });

  it('renders mermaid failures as error blocks with diagnostics', async () => {
    const { html, diagnostics } = await renderMarkdown(
      '```mermaid\nthis is ::: not a diagram\n```',
    );
    const tree = parse(html);
    const error = byClass(tree, 'mermaid--error');
    expect(error.length).toBeGreaterThan(0);
    expect(byClass(tree, 'mermaid--error-message').length).toBeGreaterThan(0);
    expect(diagnostics.some((d) => d.code === 'mermaid-render')).toBe(true);
  });

  it('leaves mermaid source untouched when mermaid is "source"', async () => {
    const { html } = await renderMarkdown(
      '```mermaid\nflowchart LR\n  a --> b\n```',
      { mermaid: 'source' },
    );
    const tree = parse(html);
    expect(byTag(tree, 'svg')).toHaveLength(0);
    const code = byTag(tree, 'code').find((el) => {
      const cn = el.properties?.className;
      const classes = Array.isArray(cn) ? cn.map(String) : [];
      return classes.includes('language-mermaid');
    });
    expect(code).toBeDefined();
  });

  it('keeps data:image URIs in img src', async () => {
    const { html } = await renderMarkdown('![pic](data:image/png;base64,AAAA)');
    const img = byTag(parse(html), 'img')[0];
    expect(attr(img, 'src')).toBe('data:image/png;base64,AAAA');
  });

  it('keeps data:image URIs in raw <img> src', async () => {
    const { html } = await renderMarkdown(
      '<img src="data:image/png;base64,AAAA" alt="pic" />',
    );
    const img = byTag(parse(html), 'img')[0];
    expect(attr(img, 'src')).toBe('data:image/png;base64,AAAA');
  });

  it('still strips unsafe image and link URLs', async () => {
    const { html } = await renderMarkdown(
      '![a](javascript:alert)\n\n![b](data:text/html;base64,AAAA)\n\n[x](data:text/html;base64,AAAA)',
    );
    const tree = parse(html);
    const images = byTag(tree, 'img');
    expect(images).toHaveLength(2);
    for (const img of images) {
      const src = attr(img, 'src');
      expect(src === '' || src === undefined).toBe(true);
    }
    const link = byTag(tree, 'a')[0];
    const href = attr(link, 'href');
    expect(href === '' || href === undefined).toBe(true);
  });

  it('highlights fenced code with hljs classes', async () => {
    const { html } = await renderMarkdown('```js\nconst a = 1;\n```');
    const code = byTag(parse(html), 'code').find((el) => {
      const cn = el.properties?.className;
      return Array.isArray(cn) && cn.includes('hljs');
    });
    expect(code).toBeDefined();
  });

  it('strips whitespace-only text inside table elements', async () => {
    const { html } = await renderMarkdown(
      '<table>\n<tr><td>a</td></tr>\n<tr><td>b</td></tr>\n</table>',
    );
    const tree = parse(html);
    for (const tag of ['table', 'tbody', 'thead', 'tfoot', 'tr']) {
      for (const el of byTag(tree, tag)) {
        const whitespaceOnly = el.children.filter(
          (c) =>
            c.type === 'text' && /^\s*$/.test((c as { value: string }).value),
        );
        expect(whitespaceOnly).toHaveLength(0);
      }
    }
    // Content is preserved.
    expect(byTag(tree, 'td').map(textOf)).toEqual(['a', 'b']);
  });

  it('keeps whitespace inside table cells', async () => {
    const { html } = await renderMarkdown(
      '<table><tr><td> a </td></tr></table>',
    );
    const td = byTag(parse(html), 'td')[0];
    expect(textOf(td)).toBe(' a ');
  });

  it('rewrites td/th align into style.text-align like the web renderer', async () => {
    const { html } = await renderMarkdown('| a | b |\n| :- | -: |\n| 1 | 2 |');
    const tree = parse(html);
    const cells = byTag(tree, 'td');
    expect(cells.length).toBeGreaterThan(0);
    for (const cell of cells) {
      expect(attr(cell, 'align')).toBeUndefined();
    }
    const styles = cells.map((c) => String(attr(c, 'style') ?? ''));
    expect(styles.some((s) => s.includes('text-align: right'))).toBe(true);
  });

  it('drops empty src/href except href on anchors', async () => {
    const { html } = await renderMarkdown(
      '![a](javascript:alert)\n\n[x](javascript:alert)\n\n<img src="">',
    );
    const tree = parse(html);
    const img = byTag(tree, 'img')[0];
    expect(attr(img, 'src')).toBeUndefined();
    const link = byTag(tree, 'a')[0];
    expect(attr(link, 'href')).toBe('');
  });

  it('strips on* event handler attributes from raw HTML', async () => {
    const { html } = await renderMarkdown(
      '<img src="x" onerror="alert(1)" />\n\n<div onclick="steal()">x</div>',
    );
    const tree = parse(html);
    for (const el of [...byTag(tree, 'img'), ...byTag(tree, 'div')]) {
      for (const key of Object.keys(el.properties ?? {})) {
        expect(/^on[A-Z]/.test(key)).toBe(false);
      }
    }
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('onclick');
  });

  it('returns title and lang metadata', async () => {
    const result = await renderMarkdown(
      '---\ntitle: My Doc\nlang: ru\n---\n\n# H',
    );
    expect(result.title).toBe('My Doc');
    expect(result.lang).toBe('ru');
  });

  it('renders CRLF input identically to LF', async () => {
    const lf = '# T\n\npara `x` and\n\n```mermaid\nflowchart LR\n  a --> b\n```\n';
    const crlf = lf.replace(/\n/g, '\r\n');
    const [a, b] = await Promise.all([
      renderMarkdown(lf),
      renderMarkdown(crlf),
    ]);
    expect(b.html).toBe(a.html);
    expect(b.title).toBe(a.title);
  }, 60000);
});
