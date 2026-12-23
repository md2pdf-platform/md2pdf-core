import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import {
  remarkPlugins,
  rehypePlugins,
  rehypePluginsBase,
  remarkRehypeOptions,
} from '../pipeline';
import {
  extractFrontMatter,
  normalizeMarkdownSource,
  resolveDocumentTitle,
} from '../meta';
import { rehypeUrlTransform } from './url-transform';
import { rehypeRawToText } from './raw-to-text';
import { rehypeTableDomParity } from './table-parity';
import { rehypeDomProps } from './dom-props';
import type { Diagnostics } from './diagnostics';

/**
 * How mermaid fenced blocks are emitted.
 *
 * - `svg` (default): each block is rendered to inline SVG, matching the web
 *   preview. Requires the async processor path.
 * - `source`: blocks stay as `pre > code.language-mermaid`; consumers that
 *   render diagrams themselves (e.g. a future client-side preview of CLI
 *   output) use this to avoid embedding SVG.
 */
export type MermaidMode = 'svg' | 'source';

/**
 * Math rendering mode.
 *
 * `html` runs `rehype-katex` and inlines the KaTeX markup — the only mode
 * implemented today. `print` is reserved for a possible MathML/SVG print
 * path and currently behaves identically to `html`.
 */
export type MathMode = 'html' | 'print';

/**
 * Options for {@link renderMarkdown}.
 */
export interface RenderOptions {
  /**
   * Stamp `data-source-line` on block elements. Defaults to `true` so
   * standalone HTML matches the web preview's exports byte-for-byte;
   * pass `false` for clean output.
   */
  sourceLine?: boolean;
  /** Mermaid handling. Defaults to `svg`. */
  mermaid?: MermaidMode;
  /** Math handling. Defaults to `html`; `print` currently aliases it. */
  math?: MathMode;
}

/**
 * Result of rendering a markdown document to standalone HTML.
 */
export interface RenderResult {
  /** Serialized inner HTML of the document body (`.markdown-body` content). */
  html: string;
  /** Non-fatal problems found while rendering (e.g. mermaid failures). */
  diagnostics: Diagnostics;
  /** Document title resolved from front matter or the first H1. */
  title: string;
  /** `lang` front matter value when present and a string. */
  lang?: string;
}

/**
 * Renders markdown source to an HTML string through the full md2pdf
 * dialect: the same remark/rehype plugin chain the web preview uses,
 * followed by the `post()`-equivalent hast passes (URL sanitizing,
 * raw-node sweep) and optional mermaid SVG rendering.
 *
 * The output is DOM-equivalent to the web preview's `.markdown-body`
 * innerHTML — verified by the golden fixture suite — but serialized by
 * `hast-util-to-html`, so it is not guaranteed byte-identical.
 *
 * @param source markdown text.
 * @param options render options; see {@link RenderOptions}.
 * @returns the rendered HTML plus metadata and diagnostics.
 */
export async function renderMarkdown(
  source: string,
  options: RenderOptions = {},
): Promise<RenderResult> {
  const diagnostics: Diagnostics = [];
  const normalized = normalizeMarkdownSource(source);

  const processor = unified()
    .use(remarkParse)
    .use(remarkPlugins)
    .use(remarkRehype, { ...remarkRehypeOptions, allowDangerousHtml: true })
    .use(options.sourceLine === false ? rehypePluginsBase : rehypePlugins)
    .use(rehypeUrlTransform)
    .use(rehypeDomProps)
    .use(rehypeRawToText)
    .use(rehypeTableDomParity);

  if ((options.mermaid ?? 'svg') === 'svg') {
    // Imported lazily so `mermaid` (~2 MB) stays out of the static graph of
    // consumers that never render diagrams, and out of this module's own
    // import chain until a document actually needs it.
    const { rehypeMermaid } = await import('./mermaid-hast');
    processor.use(rehypeMermaid, diagnostics);
  }

  const file = await processor.use(rehypeStringify).process(normalized);

  const frontMatter = extractFrontMatter(normalized);
  const lang = frontMatter?.lang;

  return {
    html: String(file),
    diagnostics,
    title: resolveDocumentTitle(normalized),
    lang: typeof lang === 'string' ? lang : undefined,
  };
}
