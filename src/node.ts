import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectFontUrls, type FontExtension } from './css/fonts';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));

/**
 * Vendor stylesheets every md2pdf document needs, in cascade order.
 * Resolved through `createRequire` so pnpm's strict layout is honored.
 */
const VENDOR_CSS_IDS = [
  'github-markdown-css/github-markdown-light.css',
  'remark-github-blockquote-alert/alert.css',
  'highlight.js/styles/github.css',
  'katex/dist/katex.min.css',
] as const;

let cachedDocumentCss: string | null = null;

/**
 * Returns the complete document stylesheet: vendor CSS (GitHub markdown,
 * alerts, highlight.js, KaTeX) followed by the authored `document-extra.css`
 * rules. Cached after the first read.
 *
 * This is the CSS a standalone renderer inlines into the HTML document —
 * the CLI equivalent of what the web app collects from `document.styleSheets`
 * at export time, minus app-chrome rules that only exist in the live app.
 *
 * @returns concatenated CSS text.
 */
export function getDocumentCss(): string {
  if (cachedDocumentCss !== null) return cachedDocumentCss;

  const parts = VENDOR_CSS_IDS.map((id) =>
    readFileSync(require.resolve(id), 'utf8'),
  );
  parts.push(readFileSync(join(here, 'css', 'document-extra.css'), 'utf8'));

  cachedDocumentCss = parts.join('\n');
  return cachedDocumentCss;
}

/**
 * MIME types for supported font extensions.
 */
const FONT_MIME: Record<FontExtension, string> = {
  woff2: 'font/woff2',
  woff: 'font/woff',
  ttf: 'font/ttf',
  otf: 'font/otf',
  eot: 'application/vnd.ms-fontobject',
};

/**
 * Result of {@link embedKatexFonts}.
 */
export interface EmbedFontsResult {
  /** Stylesheet text with embedded fonts rewritten to data URIs. */
  css: string;
  /** Number of font files successfully embedded. */
  embedded: number;
  /** Number of font URLs that could not be resolved or read. */
  failed: number;
}

/**
 * Options for {@link embedKatexFonts}.
 */
export interface EmbedFontsOptions {
  /**
   * Font extensions to embed. Defaults to `['woff2']` — the format every
   * modern browser picks first. Pass `['woff2', 'ttf']` (or `'ttf'` alone)
   * for engines without woff2 support, e.g. WeasyPrint.
   */
  formats?: readonly FontExtension[];
}

/**
 * Replaces font `url(...)` references in a stylesheet with `data:` URIs by
 * reading the files from the `katex` package's `dist/fonts` directory.
 *
 * The Node counterpart of the web app's fetch-based `embedFontUrls`: it
 * exists so CLI output (HTML files, WeasyPrint input) renders math with the
 * correct fonts fully offline. Unresolvable URLs are left untouched and
 * counted in `failed`, mirroring the web version's skip-on-failure rule.
 *
 * @param cssText stylesheet text, typically {@link getDocumentCss} output.
 * @param options font format selection.
 * @returns rewritten CSS plus embed counters.
 */
export function embedKatexFonts(
  cssText: string,
  options: EmbedFontsOptions = {},
): EmbedFontsResult {
  const formats = options.formats ?? ['woff2'];
  const fontUrls = collectFontUrls(cssText, formats);
  if (fontUrls.length === 0) {
    return { css: cssText, embedded: 0, failed: 0 };
  }

  const katexDistDir = dirname(require.resolve('katex/dist/katex.min.css'));
  let css = cssText;
  let embedded = 0;
  let failed = 0;

  for (const url of fontUrls) {
    const rel = url.replace(/^\.\//, '');
    const filePath = join(katexDistDir, rel);
    const dot = rel.lastIndexOf('.');
    const ext = rel.slice(dot + 1).toLowerCase() as FontExtension;
    const mime = FONT_MIME[ext];

    if (!mime || !existsSync(filePath)) {
      failed += 1;
      continue;
    }

    try {
      const data = readFileSync(filePath).toString('base64');
      css = css.split(url).join(`data:${mime};base64,${data}`);
      embedded += 1;
    } catch {
      failed += 1;
    }
  }

  return { css, embedded, failed };
}
