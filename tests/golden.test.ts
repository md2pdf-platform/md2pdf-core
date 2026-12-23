import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { JSDOM } from 'jsdom';
import { fromHtml } from 'hast-util-from-html';
import type { Element, ElementContent, Root, RootContent } from 'hast';
import { renderMarkdown } from '../src/render/markdown';

const FIXTURES_DIR = join(process.cwd(), 'tests', 'fixtures');
const GOLDEN_DIR = join(FIXTURES_DIR, 'golden');

/**
 * Loads every markdown fixture on disk, sorted by name for stable order.
 *
 * @returns fixture name and source pairs.
 */
function loadFixtures(): { name: string; source: string }[] {
  return readdirSync(FIXTURES_DIR)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort()
    .map((f) => ({
      name: f.replace(/\.md$/, ''),
      source: readFileSync(join(FIXTURES_DIR, f), 'utf8'),
    }));
}

/**
 * Parses an HTML fragment into a hast tree.
 *
 * @param html fragment markup.
 * @returns hast root.
 */
function parse(html: string): Root {
  return fromHtml(html, { fragment: true });
}

// The goldens were recorded under jsdom, whose CSSOM canonicalizes inline
// styles (`#0984e3` becomes `rgb(9, 132, 227)`, declarations gain spaces
// and trailing semicolons, invalid ones are dropped). hast serialization
// keeps the authored string, so both sides are round-tripped through the
// same jsdom CSSOM before comparison.
const styleProbe = new JSDOM('').window.document.createElement('div');

/**
 * Normalizes an inline style string through jsdom's CSSOM.
 *
 * @param raw raw style attribute value.
 * @returns canonical cssText, or undefined when jsdom drops it entirely.
 */
function normalizeStyle(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  styleProbe.setAttribute('style', raw);
  const cssText = styleProbe.style.cssText;
  return cssText === '' ? undefined : cssText;
}

/**
 * JSON-comparable projection of a hast node. Properties are emitted with
 * sorted keys so object key order never produces false diffs; values are
 * kept verbatim because both sides went through the same parser.
 *
 * @param node hast node.
 * @returns normalized plain object.
 */
function normalizeNode(node: RootContent | ElementContent | Root): unknown {
  if (node.type === 'text') return { t: 'text', v: node.value };
  if (node.type === 'comment') return { t: 'comment', v: node.value };
  if (node.type === 'element') {
    const el = node as Element;
    const props: Record<string, unknown> = {};
    for (const key of Object.keys(el.properties ?? {}).sort()) {
      const value =
        key === 'style'
          ? normalizeStyle(el.properties?.[key])
          : el.properties?.[key];
      if (value !== undefined) props[key] = value;
    }
    return {
      t: 'element',
      tag: el.tagName,
      props,
      kids: el.children.map(normalizeNode),
    };
  }
  if (node.type === 'root') {
    return { t: 'root', kids: node.children.map(normalizeNode) };
  }
  return { t: node.type };
}

describe('golden DOM parity with the web preview', () => {
  for (const fixture of loadFixtures()) {
    // Mermaid-heavy fixtures render dozens of diagrams through the real
    // library, far beyond the default 5s test timeout.
    it(`matches golden for ${fixture.name}`, async () => {
      const { html } = await renderMarkdown(fixture.source);
      const goldenPath = join(GOLDEN_DIR, `${fixture.name}.html`);
      const golden = readFileSync(goldenPath, 'utf8');

      // Compare parsed DOM trees, not bytes: the browser's innerHTML and
      // hast-util-to-html serialize differently but must produce the same
      // element structure, attributes and text.
      expect(normalizeNode(parse(html))).toEqual(normalizeNode(parse(golden)));
    }, 120000);
  }
});
