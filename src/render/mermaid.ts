import type { Mermaid } from 'mermaid';
import { normalizeMarkdownSource } from '../meta';

/**
 * mermaid configuration shared by every md2pdf renderer.
 *
 * `deterministic: true` swaps the canvas measurer for mermaid's built-in
 * metric tables, which is what makes the generated SVG byte-identical
 * across machines — a hard requirement for golden output parity between
 * the browser preview and Node-side rendering.
 *
 * Keep in sync with `MERMAID_CONFIG` in md2pdf-web's `MermaidBlock.tsx`
 * until the web app consumes this constant from the package.
 */
export const MERMAID_CONFIG = {
  startOnLoad: false,
  securityLevel: 'strict',
  theme: 'default',
  deterministic: true,
} as const;

/**
 * Stable diagram id derived from the source code.
 *
 * mermaid embeds the render id in the root `id` attribute of the SVG, so a
 * content hash keeps ids deterministic across renders and machines —
 * sequence counters would make golden comparisons impossible. FNV-1a 32.
 *
 * @param code mermaid diagram source.
 * @returns svg element id safe for repeated and concurrent use.
 */
export function diagramId(code: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `md2pdf-mermaid-${(hash >>> 0).toString(36)}`;
}

/**
 * Result of a single diagram render. Errors are data, not exceptions:
 * callers turn them into error blocks and diagnostics.
 */
export type MermaidRenderResult =
  { ok: true; svg: string } | { ok: false; error: string };

let mermaidPromise: Promise<Mermaid> | null = null;

/**
 * Loads mermaid on first use and returns a dedicated API instance.
 *
 * `createMermaid()` yields an object with its own registry and config
 * snapshot, so concurrent renders never fight over global state and the
 * caller's own mermaid usage (if any) is unaffected. The dynamic import
 * keeps the ~2 MB library out of the isomorphic entry's static graph.
 *
 * @returns the shared mermaid API instance.
 */
async function loadMermaid(): Promise<Mermaid> {
  mermaidPromise ??= import('mermaid').then((m) => m.createMermaid());
  return mermaidPromise;
}

/**
 * Runs `fn` with the process timezone pinned to UTC.
 *
 * mermaid's date-aware diagrams (gantt) resolve calendar dates through
 * local-time `Date` APIs, so `deterministic: true` alone does not make
 * their SVG identical across machines in different timezones. UTC is the
 * canonical rendering zone for md2pdf documents.
 *
 * @param fn async work to run under the pinned timezone.
 * @returns the result of `fn`.
 * @remarks In browsers `process.env` does not exist and the pin is
 * skipped — client-side mermaid keeps the browser timezone, which is an
 * accepted limitation of DOM-side rendering.
 */
function withUtcTimezone<T>(fn: () => Promise<T>): Promise<T> {
  if (typeof process === 'undefined' || !process.env) return fn();
  const previous = process.env.TZ;
  process.env.TZ = 'UTC';
  return fn().finally(() => {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  });
}

let renderQueue: Promise<void> = Promise.resolve();

/**
 * Single-line error text for display.
 *
 * mermaid v13 `MermaidError` carries a multi-line code frame in `message`
 * and a summary in `shortMessage`; generic errors fall back to `message`.
 *
 * @param err unknown thrown value.
 * @returns displayable error message.
 */
export function mermaidErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const short = (err as { shortMessage?: unknown }).shortMessage;
    return typeof short === 'string' && short ? short : err.message;
  }
  return String(err);
}

/**
 * Renders one mermaid diagram to an SVG string.
 *
 * Renders are serialized through a queue: mermaid's layout is CPU-bound
 * (concurrency buys nothing) and serialization keeps the temporary UTC
 * timezone pin from leaking into or being restored during a concurrent
 * render.
 *
 * @param code mermaid diagram source (the fenced block content).
 * @returns the SVG markup, or a displayable error — never throws.
 */
export function renderMermaidSvg(
  code: string,
): Promise<MermaidRenderResult> {
  const result = renderQueue.then(() => renderOne(code));
  renderQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

/**
 * Single queued render under the UTC timezone pin.
 *
 * @param code mermaid diagram source.
 * @returns the SVG markup, or a displayable error — never throws.
 */
async function renderOne(code: string): Promise<MermaidRenderResult> {
  return withUtcTimezone(async () => {
    try {
      const mermaid = await loadMermaid();
      mermaid.initialize(MERMAID_CONFIG);
      // Line endings are normalized so the diagram id hash and the SVG are
      // identical whether the source document used LF or CRLF.
      const source = normalizeMarkdownSource(code);
      const { svg } = await mermaid.render(diagramId(source), source);
      return { ok: true, svg };
    } catch (err) {
      return { ok: false, error: mermaidErrorMessage(err) };
    }
  });
}
