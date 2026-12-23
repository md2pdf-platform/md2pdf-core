/**
 * @overklassniy/md2pdf-core — isomorphic entry point.
 *
 * Everything exported here is environment-neutral: no `node:*` imports, no
 * DOM APIs, no React. Node-only helpers (filesystem CSS/font access) live
 * behind the `@overklassniy/md2pdf-core/node` subpath.
 */

// Markdown pipeline (remark/rehype plugin chains shared with the web app).
export {
  remarkPlugins,
  rehypePlugins,
  rehypePluginsBase,
  remarkRehypeOptions,
} from './pipeline';

// Custom remark/rehype plugins implementing the md2pdf dialect.
export { remarkDirectives } from './plugins/directives';
export { remarkSubSup } from './plugins/subsup';
export { remarkInlineToc } from './plugins/toc';
export { remarkPagebreak } from './plugins/pagebreak';
export { remarkAlertTitle } from './plugins/alertTitle';
export { rehypeSourceLine } from './plugins/sourceline';

// Front matter and document metadata helpers.
export {
  extractFrontMatter,
  normalizeMarkdownSource,
  resolveDocumentTitle,
  toFileName,
} from './meta';

// Page setup model and @page CSS builders.
export {
  DEFAULT_PAGE_SETTINGS,
  buildPageCss,
  buildPagedPageCss,
} from './page/settings';
export type { PageSettings } from './page/settings';
export { buildWeasyPageCss } from './page/css';

// Standalone rendering: markdown → HTML string.
export { renderMarkdown } from './render/markdown';
export type {
  RenderOptions,
  RenderResult,
  MermaidMode,
  MathMode,
} from './render/markdown';
export { buildStandaloneHtmlDocument } from './render/document';
export type { StandaloneDocumentOptions } from './render/document';

// Mermaid wrapper shared by renderers and tests.
export {
  MERMAID_CONFIG,
  diagramId,
  renderMermaidSvg,
  mermaidErrorMessage,
} from './render/mermaid';
export type { MermaidRenderResult } from './render/mermaid';

// URL sanitizer used by standalone rendering (react-markdown parity).
export {
  defaultUrlTransform,
  markdownUrlTransform,
} from './render/url-transform';

// Font URL extraction from stylesheet text.
export { collectFontUrls, FONT_EXTENSIONS } from './css/fonts';
export type { FontExtension } from './css/fonts';

// Diagnostic types collected during rendering.
export type {
  Diagnostic,
  DiagnosticSeverity,
  Diagnostics,
} from './render/diagnostics';
