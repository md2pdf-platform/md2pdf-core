<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="md2pdf-core — the shared Markdown pipeline behind md2pdf-web and md2pdf-cli">
</p>

# @overklassniy/md2pdf-core

The isomorphic core of the md2pdf platform: one Markdown dialect, one
render pipeline, consumed identically by `md2pdf-web` and `md2pdf-cli`.

- **Markdown → HTML** — `renderMarkdown` plus the remark/rehype plugin
  chains: GFM, directives, alerts, footnotes, task lists, TOC and
  source-line attributes.
- **Standalone documents** — `buildStandaloneHtmlDocument` and
  `getDocumentCss` produce a complete, self-contained HTML file.
- **Print model** — page settings and `@page` CSS builders for both
  browser (paged.js) and WeasyPrint output.
- **Diagrams** — deterministic Mermaid rendering: byte-identical SVG
  across machines.

The package ships TypeScript sources directly (`exports` point at
`src/*.ts`) so consumers compile it with their own toolchain — Vite
for the web app, `tsx`/`tsup` for the CLI.

## Usage

```ts
import {
  renderMarkdown,
  buildStandaloneHtmlDocument,
} from '@overklassniy/md2pdf-core';
import {
  getDocumentCss,
  embedKatexFonts,
} from '@overklassniy/md2pdf-core/node';

const { html, title, lang, diagnostics } = await renderMarkdown(source);
const document = buildStandaloneHtmlDocument({
  title,
  bodyHtml: html,
  cssText: embedKatexFonts(getDocumentCss()).css,
  lang,
});
```

## Golden parity

`tests/fixtures/golden/*.html` was recorded from the md2pdf-web preview
(jsdom DOM). `tests/golden.test.ts` re-renders every fixture through
`renderMarkdown` and compares normalized hast trees, so any drift
between the two pipelines fails CI. Regenerate web goldens with
`GOLDEN_UPDATE=1` inside md2pdf-web, then copy them here.

`pnpm-workspace.yaml` pins the whole unified/remark/rehype subgraph to
the exact versions md2pdf-web resolves — `^` ranges float to newer
minors and silently change output. Bump pins deliberately, with
regenerated goldens.

## Layout

- `src/index.ts` — isomorphic entry point: pipeline, plugins, meta
  helpers, page settings/CSS builders, `renderMarkdown`,
  `buildStandaloneHtmlDocument`. No `node:*` imports, no DOM APIs, no
  React.
- `src/node.ts` — Node-only entry (`@overklassniy/md2pdf-core/node`):
  filesystem resolution of vendor CSS and KaTeX font embedding.
- `src/css/` — authored document stylesheet plus font URL utilities.
- `src/page/` — page setup model and `@page` CSS builders
  (browser/paged.js and WeasyPrint variants).
- `src/plugins/` — local remark/rehype plugins implementing the
  dialect.
- `src/render/` — standalone markdown → HTML rendering and
  DOM-parity transforms replicating react-markdown's output.
- `tests/` — golden DOM-parity suite against HTML recorded from the
  web preview, plus unit tests.

## License

MIT
