/**
 * Diagnostic severity levels shared by every core renderer.
 */
export type DiagnosticSeverity = 'info' | 'warning' | 'error';

/**
 * A single non-fatal problem found while rendering a document.
 *
 * Diagnostics never abort rendering: mermaid syntax errors, skipped font
 * files and similar issues are collected so callers (CLI exit codes, web
 * toasts) can surface them after the fact.
 */
export interface Diagnostic {
  severity: DiagnosticSeverity;
  /** Stable machine-readable code, e.g. `mermaid-render`. */
  code: string;
  message: string;
  /** 1-based source line when the diagnostic maps to one. */
  line?: number;
  /** 1-based source column when known. */
  column?: number;
  /** Path or URI of the offending source, when applicable. */
  source?: string;
}

/**
 * Mutable diagnostic collection passed through render options.
 */
export type Diagnostics = Diagnostic[];
