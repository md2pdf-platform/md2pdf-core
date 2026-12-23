# src/plugins/

Local remark/rehype plugins implementing the md2pdf Markdown dialect.
Moved verbatim from `md2pdf-web/src/markdown/plugins/` — they are pure
mdast/hast transforms with no environment dependencies.

## Contents

- `directives.ts` — `remarkDirectives`: maps `:::name[title]` container
  directives to styled `div.directive--*` elements.
- `subsup.ts` — `remarkSubSup`: `~sub~`/`^sup^` inline notation (gfm runs
  with `singleTilde: false` so `~~` stays strikethrough).
- `toc.ts` — `remarkInlineToc`: replaces `[TOC]` / `[TOC "Title"]` with a
  linked table of contents built from the document headings.
- `pagebreak.ts` — `remarkPagebreak`: turns `\newpage` into a
  `.page-break` element honored by print CSS.
- `alertTitle.ts` — `remarkAlertTitle`: rewrites GitHub alert markers into
  the legacy title form consumed by `remark-github-blockquote-alert`.
- `sourceline.ts` — `rehypeSourceLine`: stamps `data-source-line` on block
  elements for the web preview's scroll sync. Appended only in
  `rehypePlugins`; standalone renderers opt out via `sourceLine: false`.

## Dependencies

Registered in `src/pipeline.ts` (`remarkPlugins`, `rehypePluginsBase`,
`rehypePlugins`). Order is significant — see the comments there.
