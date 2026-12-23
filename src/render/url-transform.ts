import { urlAttributes } from 'html-url-attributes';
import { visit } from 'unist-util-visit';
import type { Element, Root } from 'hast';

/**
 * Protocols allowed by the URL sanitizer. Identical to the allowlist
 * react-markdown applies before calling a `urlTransform`.
 */
const safeProtocol = /^(https?|ircs?|mailto|xmpp)$/i;

/**
 * URL sanitizer matching react-markdown's `defaultUrlTransform`.
 *
 * A value is kept when it has no protocol (relative URL), the first colon
 * sits after a `/`, `?` or `#` (not a protocol separator), or the protocol
 * is in the safe allowlist. Everything else — `javascript:`, `data:` on
 * non-image targets, `vbscript:` — collapses to an empty string.
 *
 * @param value raw attribute value.
 * @returns the sanitized URL.
 */
export function defaultUrlTransform(value: string): string {
  const colon = value.indexOf(':');
  const questionMark = value.indexOf('?');
  const numberSign = value.indexOf('#');
  const slash = value.indexOf('/');

  if (
    colon === -1 ||
    (slash !== -1 && colon > slash) ||
    (questionMark !== -1 && colon > questionMark) ||
    (numberSign !== -1 && colon > numberSign) ||
    safeProtocol.test(value.slice(0, colon))
  ) {
    return value;
  }

  return '';
}

/**
 * URL sanitizer used for standalone rendering.
 *
 * Identical to the web app's `markdownUrlTransform`: the react-markdown
 * default plus a `data:image/*` exception for `img.src` only. Scripts
 * cannot execute through an image element, while `href`, `srcSet` and
 * non-image `data:` payloads (e.g. `data:text/html`) stay sanitized.
 *
 * @param url raw attribute value.
 * @param key hast property name being sanitized.
 * @param node element owning the property.
 * @returns the sanitized URL.
 */
export function markdownUrlTransform(
  url: string,
  key: string,
  node: Element,
): string {
  if (
    key === 'src' &&
    node.tagName === 'img' &&
    url.startsWith('data:image/')
  ) {
    return url;
  }
  return defaultUrlTransform(url);
}

/**
 * Rehype plugin applying {@link markdownUrlTransform} to every URL-bearing
 * property, replicating the `post()` pass react-markdown performs on the
 * hast tree before converting it to React elements.
 *
 * @returns a hast transformer.
 */
export function rehypeUrlTransform() {
  return (tree: Root) => {
    visit(tree, 'element', (node: Element) => {
      const properties = node.properties;
      if (!properties) return;

      for (const key in urlAttributes) {
        if (!Object.hasOwn(properties, key)) continue;
        const test = urlAttributes[key];
        if (test === null || test.includes(node.tagName)) {
          const value = properties[key];
          properties[key] = markdownUrlTransform(
            String(value || ''),
            key,
            node,
          );
        }
      }
    });
  };
}
