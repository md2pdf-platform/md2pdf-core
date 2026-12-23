# src/css/

Stylesheet assets and helpers for standalone documents.

## Contents

- `document-extra.css` — authored CSS merged from md2pdf-web's
  `styles/markdown.scss` (scoped to `.markdown-body` instead of `.preview`
  so exports and CLI output get the same styling) and the document-level
  rules of `styles/print.scss` (`.page-break`, heading anchors, etc.).
- `fonts.ts` — `collectFontUrls()`/`FONT_EXTENSIONS`: extracts font `url()`
  targets from stylesheet text for embedding.
- `fonts.test.ts` — unit tests for `fonts.ts`.

## Dependencies

`document-extra.css` is read by `src/node.ts` (`getDocumentCss`) which
concatenates it after the vendor stylesheets resolved via package paths
(`github-markdown-css`, `remark-github-blockquote-alert`, `highlight.js`,
`katex`). Vendor CSS is intentionally not copied: `katex.min.css` references
`fonts/...` relatively, so consumers must resolve it from the package.
