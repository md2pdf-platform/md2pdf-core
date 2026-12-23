# src/render/

Standalone markdown → HTML rendering: `renderMarkdown()` runs the shared
pipeline and then applies the post-passes that replicate what
react-markdown + React DOM do on the web side, so the serialized HTML is
DOM-equivalent to the preview's `.markdown-body`.

## Contents

- `markdown.ts` — `renderMarkdown(source, options)`: the main entry.
  Returns `{ html, diagnostics, title, lang }`. `mermaid: 'source'` keeps
  diagram code instead of inline SVG; `sourceLine: false` drops
  `data-source-line` attributes.
- `document.ts` — `buildStandaloneHtmlDocument()`: wraps body HTML into a
  full `<!doctype html>` document, byte-compatible with the web app's
  `exportHtml()`.
- `mermaid.ts` — mermaid v13 wrapper: shared `MERMAID_CONFIG`
  (`deterministic: true` for cross-machine identical SVG), content-hash
  `diagramId()`, lazy `createMermaid()` instance, `renderMermaidSvg()`
  returning errors as data.
- `mermaid-hast.ts` — `rehypeMermaid`: replaces `pre > code.language-mermaid`
  with rendered SVG or the same error block markup the web `MermaidBlock`
  component produces; records `mermaid-render` diagnostics.
- `url-transform.ts` — `defaultUrlTransform`/`markdownUrlTransform`
  (exact react-markdown port plus the `data:image/*` `img.src` exception)
  and `rehypeUrlTransform`, the `post()`-equivalent hast sweep.
- `raw-to-text.ts` — `rehypeRawToText`: leftover `raw` hast nodes degrade
  to escaped text, matching react-markdown's `post()`.
- `table-parity.ts` — `rehypeTableDomParity`: drops whitespace-only text
  inside table elements and rewrites `td`/`th align` to
  `style="text-align: ..."`, mirroring `hast-util-to-jsx-runtime`.
- `dom-props.ts` — `rehypeDomProps`: strips `on*` event handler attributes
  (live XSS vectors in standalone HTML; React discards them as
  non-functions) and empty `src`/`href` values except `href=""` on anchors,
  matching React DOM `setProp`.
- `diagnostics.ts` — `Diagnostic`/`Diagnostics` types collected during
  rendering (e.g. mermaid failures) without aborting.
- `markdown.test.ts`, `mermaid.test.ts`, `document.test.ts`,
  `url-transform.test.ts` — unit tests; the DOM-parity suite lives in
  `tests/golden.test.ts`.

## Dependencies

`markdown.ts` wires `../pipeline.ts`, `../meta.ts` and the local
transforms; `mermaid-hast.ts` uses `mermaid.ts`; `node.ts` consumers pair
`renderMarkdown` output with `getDocumentCss()`/`embedKatexFonts()`.
