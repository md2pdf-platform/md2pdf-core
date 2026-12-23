import { visit } from 'unist-util-visit';
import type { ElementContent, Root } from 'hast';

/**
 * Rehype plugin converting leftover `raw` hast nodes into `text` nodes.
 *
 * react-markdown's `post()` pass does the same when `skipHtml` is false:
 * mdast `html` nodes that survived `rehype-raw` (which normally consumes
 * all of them) degrade to escaped text instead of being emitted verbatim.
 * Running this sweep keeps standalone HTML output byte-equivalent to the
 * web preview's DOM.
 *
 * @returns a hast transformer.
 */
export function rehypeRawToText() {
  return (tree: Root) => {
    visit(tree, 'raw', (node, index, parent) => {
      if (parent && typeof index === 'number') {
        parent.children[index] = {
          type: 'text',
          value: node.value,
        } as ElementContent;
        return index;
      }
    });
  };
}
