# Security Policy

## Scope

`@overklassniy/md2pdf-core` is an isomorphic library: it runs in the
browser (inside `md2pdf-web`) and in Node.js (inside `md2pdf-cli`). It
turns Markdown into HTML, standalone documents, page CSS and Mermaid
SVG.

Security issues in scope for this project include, for example:

- injection of unsafe markup through the Markdown pipeline — the output
  HTML is rendered by browsers, so anything that survives sanitization
  matters;
- unsafe handling of raw HTML, directives or embedded content in the
  dialect;
- flaws in the generated `@page`/print CSS that could break out of the
  intended document model;
- vulnerabilities in how Mermaid diagrams or KaTeX fonts are embedded.

Bugs in upstream dependencies (remark/rehype, mermaid, KaTeX) are best
reported to those projects directly; report them here as well if this
package integrates them in an unsafe way.

## Supported versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | Yes                |
| < 0.1   | No                 |

Only the latest release on the default branch receives security fixes.

## Reporting a vulnerability

Do not open a public GitHub issue for a security vulnerability.

Report privately through
[GitHub Security Advisories](https://github.com/md2pdf-platform/md2pdf-core/security/advisories/new)
for this repository.

Include:

- a description of the vulnerability and its impact;
- steps to reproduce, with a minimal Markdown input if relevant;
- the consuming application and version where you observed it;
- any suggested fix or mitigation, if you have one.

You can expect an initial response within a few days. If the report is
confirmed, a fix will be prepared and released before the issue is
disclosed publicly, and you will be credited in the advisory unless you
prefer to remain anonymous.
