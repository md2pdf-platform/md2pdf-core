# tests/fixtures/

Markdown corpus for the golden DOM-parity suite and render tests.

## Contents

- `*.md` — ten fixtures covering the dialect surface: `sample` (the app
  default document), `dialect-features`, `dialect-adversarial`,
  `edge-cases`, `raw-html`, `api-notes`, `report`, `math` (generated from
  49 formulas), `mermaid-all` (generated from 21 `.mmd` sources) and
  `unicode`. Copied from the md2pdf-cli-rust spike corpus and md2pdf
  crate fixtures.
- `golden/*.html` — expected DOM recorded from md2pdf-web's preview via
  jsdom (`body.innerHTML` of `.markdown-body`). Do not edit by hand;
  regenerate in md2pdf-web with `GOLDEN_UPDATE=1 pnpm test golden` and
  copy the files here.

## Dependencies

`tests/golden.test.ts` reads every `*.md` and its matching
`golden/<name>.html`. Excluded from Prettier via the root
`.prettierignore`.
