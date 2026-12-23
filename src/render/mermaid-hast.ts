import { visit } from 'unist-util-visit';
import type { Element, ElementContent, Parent, Root } from 'hast';
import { fromHtml } from 'hast-util-from-html';
import { renderMermaidSvg } from './mermaid';
import type { Diagnostics } from './diagnostics';

const MERMAID_CLASS = 'language-mermaid';

interface Replacement {
  parent: Parent;
  index: number;
  node: Element;
}

/**
 * Returns the text content of a hast subtree.
 *
 * @param node subtree root.
 * @returns concatenated text of all descendant text nodes.
 */
function textContent(node: Element | ElementContent): string {
  if (node.type === 'text') return node.value;
  if (node.type !== 'element') return '';
  return node.children.map(textContent).join('');
}

/**
 * Finds the single `code` child of a `pre` element when it carries the
 * mermaid language class. The class check is a substring match on the
 * joined class list, mirroring the web component's `className.includes`.
 *
 * @param pre candidate `pre` element.
 * @returns the code element, or undefined.
 */
function mermaidCodeChild(pre: Element): Element | undefined {
  if (pre.children.length !== 1) return undefined;
  const child = pre.children[0];
  if (child.type !== 'element' || child.tagName !== 'code') return undefined;
  const className = child.properties?.className;
  const classes = Array.isArray(className)
    ? className.join(' ')
    : String(className ?? '');
  return classes.includes(MERMAID_CLASS) ? child : undefined;
}

/**
 * Builds the error block matching the web preview's `MermaidBlock` output:
 * the diagram source in a plain `pre > code`, plus the parser message.
 *
 * @param source diagram source shown to the reader.
 * @param error displayable error message.
 * @returns the error `div` element.
 */
function mermaidErrorElement(source: string, error: string): Element {
  return {
    type: 'element',
    tagName: 'div',
    properties: { className: ['mermaid', 'mermaid--error'] },
    children: [
      {
        type: 'element',
        tagName: 'pre',
        properties: {},
        children: [
          {
            type: 'element',
            tagName: 'code',
            properties: {},
            children: [{ type: 'text', value: source }],
          },
        ],
      },
      {
        type: 'element',
        tagName: 'p',
        properties: { className: ['mermaid--error-message'] },
        children: [{ type: 'text', value: error }],
      },
    ],
  };
}

/**
 * Rehype plugin replacing `pre > code.language-mermaid` blocks with rendered
 * SVG, replicating what the web preview's `MermaidBlock` React component
 * does on the client.
 *
 * Successful renders become `<div class="mermaid">` wrapping the parsed SVG
 * tree (real hast elements, so `rehype-stringify` needs no raw-node escape
 * hatch). Failures become the same error block the component renders and
 * record a `mermaid-render` warning diagnostic.
 *
 * The transformer is async: diagram renders are awaited sequentially in
 * document order, which keeps output deterministic.
 *
 * @param diagnostics optional collection receiving render warnings.
 * @returns an async hast transformer.
 */
export function rehypeMermaid(diagnostics?: Diagnostics) {
  return async (tree: Root) => {
    const jobs: Replacement[] = [];

    visit(tree, 'element', (node: Element, index, parent) => {
      if (node.tagName !== 'pre' || !parent || index === undefined) return;
      const code = mermaidCodeChild(node);
      if (!code) return;
      jobs.push({ parent: parent as Parent, index, node });
    });

    for (const job of jobs) {
      const code = mermaidCodeChild(job.node);
      if (!code) continue;
      // Same normalization as the web component's codeText(): strip one
      // trailing newline left by the fenced block.
      const source = textContent(code).replace(/\n$/, '');

      const result = await renderMermaidSvg(source);

      if (result.ok) {
        const fragment = fromHtml(result.svg, { fragment: true });
        job.parent.children[job.index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['mermaid'] },
          children: fragment.children as ElementContent[],
        };
      } else {
        diagnostics?.push({
          severity: 'warning',
          code: 'mermaid-render',
          message: result.error,
          line: job.node.position?.start.line,
        });
        job.parent.children[job.index] = mermaidErrorElement(
          source,
          result.error,
        );
      }
    }
  };
}
