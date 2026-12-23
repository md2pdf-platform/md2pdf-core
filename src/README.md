# src/

Package sources. Everything here is plain TypeScript compiled by the
consumer's toolchain; the package exports `src/*.ts` directly.

## Contents

- `index.ts` — isomorphic barrel: re-exports the pipeline, plugins, meta
  helpers, page builders, renderers and shared types. This is the `.`
  export and must stay free of `node:*` imports, DOM APIs and React.
- `node.ts` — Node-only helpers behind the `./node` subpath export:
  `getDocumentCss()` (vendor + authored stylesheets resolved through
  `createRequire`) and `embedKatexFonts()` (font `url()` → `data:` URIs).
- `pipeline.ts` — ordered remark and rehype plugin arrays
  (`remarkPlugins`, `rehypePluginsBase`, `rehypePlugins`,
  `remarkRehypeOptions`). Single source of truth for the md2pdf dialect,
  shared verbatim with md2pdf-web.
- `meta.ts` — YAML front matter parsing, document title resolution and
  file-name sanitizing.
- `meta.test.ts` — unit tests for `meta.ts`.
- `plugins/` — local remark/rehype plugins (see `plugins/README.md`).
- `render/` — standalone markdown → HTML rendering (see `render/README.md`).
- `css/` — authored document stylesheet and font utilities
  (see `css/README.md`).
- `page/` — page setup model and `@page` CSS builders
  (see `page/README.md`).

## Dependencies

- `render/markdown.ts` consumes `pipeline.ts`, `meta.ts` and the
  url/raw/table/dom post-transforms in `render/`.
- `node.ts` reads files from `css/document-extra.css` and resolves vendor
  stylesheets from `github-markdown-css`, `remark-github-blockquote-alert`,
  `highlight.js` and `katex`.
