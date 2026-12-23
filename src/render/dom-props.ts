import { visit } from 'unist-util-visit';
import type { Element, Root } from 'hast';

/**
 * hast property names that `hast-util-to-jsx-runtime` maps to React event
 * handler props (`onError`, `onClick`, ...). React only accepts functions
 * for these; string values from raw HTML are dropped with a dev warning,
 * so the attribute never reaches the DOM.
 */
const EVENT_HANDLER_PROPERTY = /^on[A-Z]/;

/**
 * Rehype plugin replicating the attribute-level normalization React DOM
 * applies when the web preview's hast tree becomes elements:
 *
 * - `on*` event handler properties are removed. In the browser preview
 *   React discards non-function handler values; in standalone HTML the
 *   same attributes would be live XSS vectors (`onerror`, `onload`, ...),
 *   so stripping them is both parity and a security requirement.
 * - empty-string `src`/`href` values are removed, except `href=""` on
 *   anchors. React DOM's `setProp` does exactly this (it warns that an
 *   empty `src` makes the browser refetch the page); `href=""` on `<a>`
 *   is the documented exception for placeholder links.
 *
 * @returns a hast transformer.
 */
export function rehypeDomProps() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      const properties = node.properties;
      if (!properties) return;

      for (const key of Object.keys(properties)) {
        if (EVENT_HANDLER_PROPERTY.test(key)) {
          delete properties[key];
          continue;
        }
        if (
          (key === 'src' || key === 'href') &&
          properties[key] === '' &&
          !(node.tagName === 'a' && key === 'href')
        ) {
          delete properties[key];
        }
      }
    });
  };
}
