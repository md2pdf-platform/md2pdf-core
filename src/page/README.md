# src/page/

Page setup model and `@page` CSS builders shared by the print pipelines.

## Contents

- `settings.ts` — `PageSettings` interface, `DEFAULT_PAGE_SETTINGS`,
  `buildPageCss()`/`buildPagedPageCss()` (browser print + paged.js margin
  boxes) and the shared helpers `pageSizeValue`, `escapeCssContent`,
  `MARGIN_VALUES`, `PAGE_DIMENSIONS`.
- `css.ts` — `buildWeasyPageCss()`: `@page` rule with native margin boxes
  (`@top-center`/`@bottom-center`) for WeasyPrint, which the CLI uses for
  PDF output.
- `settings.test.ts` — unit tests for both builders.

## Dependencies

Used by md2pdf-web's `src/export/` (print/paged export) and by the future
md2pdf-cli PDF path. `page/css.ts` imports the private helpers from
`settings.ts`; `index.ts` re-exports the public API.
