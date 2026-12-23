# tests/

Integration-level tests for the package.

## Contents

- `golden.test.ts` — DOM-parity suite: renders every fixture through
  `renderMarkdown()` and compares the normalized hast tree against the
  golden HTML recorded from the md2pdf-web preview (jsdom). `style`
  attributes are round-tripped through jsdom's CSSOM on both sides because
  the browser canonicalizes them (`#0984e3` → `rgb(9, 132, 227)`).
- `fixtures/` — markdown corpus plus recorded goldens (see
  `fixtures/README.md`).

Unit tests for individual modules are colocated under `src/` as
`*.test.ts`.
