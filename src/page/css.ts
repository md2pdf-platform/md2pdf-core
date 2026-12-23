import {
  MARGIN_VALUES,
  pageMarginBoxes,
  pageSizeValue,
  type PageSettings,
} from './settings';

/**
 * Builds the `@page` rule consumed by WeasyPrint (and any CSS Paged Media
 * engine) for CLI PDF output.
 *
 * Unlike {@link buildPagedPageCss} — which paged.js turns into DOM elements —
 * this variant relies on native margin boxes (`@top-center`,
 * `@bottom-center`), which WeasyPrint renders directly into the page margin.
 *
 * The `paged` flag is ignored: CLI output always uses margin boxes when a
 * margin area exists. When the margin preset resolves to `0` there is no
 * margin area to draw into, so margin boxes are omitted entirely — callers
 * should surface a diagnostic if a header or page numbers were requested.
 *
 * @param settings current page settings.
 * @returns CSS text for the WeasyPrint `@page` rule.
 */
export function buildWeasyPageCss(settings: PageSettings): string {
  return [
    `@page { size: ${pageSizeValue(settings)}; margin: ${MARGIN_VALUES[settings.margin]};`,
    ...pageMarginBoxes(settings, true).map((box) => `  ${box}`),
    '}',
  ].join('\n');
}
