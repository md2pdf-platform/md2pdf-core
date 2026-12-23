import { visit } from 'unist-util-visit';
import type { Element, Root } from 'hast';

/**
 * Elements inside which `hast-util-to-jsx-runtime` drops whitespace-only
 * text children when rendering through react-markdown.
 */
const TABLE_ELEMENTS = new Set(['table', 'tbody', 'thead', 'tfoot', 'tr']);

/**
 * Elements whose `align` property `hast-util-to-jsx-runtime` rewrites into
 * `style.textAlign` (`tableCellAlignToStyle`, on by default).
 */
const TABLE_CELL_ELEMENTS = new Set(['td', 'th']);

// HTML space characters, same set as `hast-util-whitespace`.
const HTML_WHITESPACE = /[ \t\n\f\r]/g;

/**
 * Merges a `text-align` declaration into a style string, replacing any
 * existing `text-align` declaration — the string-level equivalent of
 * assigning `style.textAlign` on a parsed style object.
 *
 * @param style current style attribute value (string or absent).
 * @param align alignment keyword from the `align` attribute.
 * @returns canonical `prop: value;` declaration list.
 */
function styleWithTextAlign(style: unknown, align: string): string {
  const declarations = (typeof style === 'string' ? style : '')
    .split(';')
    .map((declaration) => declaration.trim())
    .filter(
      (declaration) =>
        declaration !== '' && !/^text-align\s*:/i.test(declaration),
    );
  declarations.push(`text-align: ${align}`);
  return `${declarations.join('; ')};`;
}

/**
 * Rehype plugin replicating the table-related DOM normalization that
 * `hast-util-to-jsx-runtime` applies for react-markdown:
 *
 * - whitespace-only text children of `table`, `tbody`, `thead`, `tfoot`
 *   and `tr` are dropped (browsers foster-parent or collapse them anyway);
 * - `align` on `td`/`th` becomes `style="text-align: ..."` instead of the
 *   presentational attribute.
 *
 * Both adjustments keep standalone HTML DOM-equivalent to the web preview
 * and avoid stray anonymous boxes in paged media engines.
 *
 * @returns a hast transformer.
 */
export function rehypeTableDomParity() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      if (TABLE_ELEMENTS.has(node.tagName)) {
        node.children = node.children.filter(
          (child) =>
            child.type !== 'text' ||
            child.value.replace(HTML_WHITESPACE, '') !== '',
        );
      }

      if (!TABLE_CELL_ELEMENTS.has(node.tagName)) return;
      const properties = node.properties;
      if (!properties) return;
      const align = properties.align;
      if (typeof align !== 'string' || align === '') return;
      // Non-string style values cannot occur from parsing; keep `align`
      // rather than dropping declarations we cannot merge.
      if (
        properties.style !== undefined &&
        typeof properties.style !== 'string'
      ) {
        return;
      }
      properties.style = styleWithTextAlign(properties.style, align);
      delete properties.align;
    });
  };
}
