/**
 * Options for {@link buildStandaloneHtmlDocument}.
 */
export interface StandaloneDocumentOptions {
  /** Value for the `<title>` element (already resolved by the caller). */
  title: string;
  /** Inner HTML of the `.markdown-body` element. */
  bodyHtml: string;
  /** CSS text inlined into a single `<style>` element. */
  cssText: string;
  /** Optional `lang` attribute for the `<html>` element. */
  lang?: string;
  /** Optional raw markup injected at the end of `<head>` (e.g. font links). */
  extraHead?: string;
}

/**
 * Escapes text for interpolation into HTML markup and CSS-adjacent
 * attributes. Mirrors the helper used by the web app's HTML export.
 *
 * @param value raw text.
 * @returns HTML-escaped text.
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Wraps rendered body HTML into a standalone HTML document.
 *
 * The structure replicates the web app's `exportHtml()` output exactly:
 * `doctype`, `meta charset`, `title`, one inlined `<style>`, optional
 * `extraHead`, and the body inside
 * `<main class="markdown-body" style="max-width: 980px; margin: 0 auto; padding: 2rem;">`.
 * Lines that would be empty are dropped, matching the original join.
 *
 * @param options document parts.
 * @returns the complete HTML document text.
 */
export function buildStandaloneHtmlDocument(
  options: StandaloneDocumentOptions,
): string {
  const { title, bodyHtml, cssText, lang, extraHead } = options;

  return [
    '<!doctype html>',
    `<html${lang ? ` lang="${escapeHtml(lang)}"` : ''}><head>`,
    '<meta charset="utf-8" />',
    `<title>${escapeHtml(title)}</title>`,
    `<style>${cssText}</style>`,
    extraHead ?? '',
    '</head><body>',
    `<main class="markdown-body" style="max-width: 980px; margin: 0 auto; padding: 2rem;">${bodyHtml}</main>`,
    '</body></html>',
  ]
    .filter((line) => line !== '')
    .join('\n');
}
