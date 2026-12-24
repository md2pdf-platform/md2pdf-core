# Contributing to md2pdf-core

Thanks for your interest in contributing. This document describes how to set
up the project, the conventions this repository follows, and how to get a
change merged.

## Prerequisites

- Node.js >= 22
- pnpm 12 via corepack (`corepack enable`, then `corepack pnpm --version`)

## Setup

```bash
git clone https://github.com/md2pdf-platform/md2pdf-core.git
cd md2pdf-core
pnpm install
```

The package ships TypeScript sources directly — there is no build step.
Consumers (`md2pdf-web`, `md2pdf-cli`) compile it with their own toolchain.

## Development commands

| Command          | Purpose                    |
| ---------------- | -------------------------- |
| `pnpm test`      | run Vitest (unit + golden) |
| `pnpm lint`      | ESLint                     |
| `pnpm typecheck` | `tsc --noEmit`             |
| `pnpm format`    | Prettier                   |

## Before submitting a pull request

1. Run `pnpm lint`, `pnpm typecheck`, and `pnpm test`. All three must pass.
2. Run `pnpm format` to normalize formatting.
3. Add or update tests for behavior changes.
4. Update the README and any affected directory `README.md` files when the
   change alters documented behavior or adds/removes files.

## Conventions

- **Language.** All code, comments, documentation, issues, and commit messages
  are in English.
- **Commits.** Commit messages follow
  [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):
  `type(scope): description`, imperative mood, under 72 characters. Reference
  related issues with `Refs #N`, `Fixes #N`, or `Closes #N` footers.
- **Comments and docs.** JSDoc for TypeScript/JavaScript. Plain text only:
  no emojis, no decorative Unicode, no pseudographics.
- **Directory READMEs.** Every directory that holds source code or other
  project artifacts has a `README.md` describing its purpose and contents.
  When you create a directory or meaningfully change one, add or update its
  README in the same change.
- **Reuse first.** Before adding a new utility or plugin, search `src/` for
  an existing implementation and extend it instead of duplicating.
- **Environment neutrality.** `src/index.ts` must stay free of `node:*`
  imports, DOM APIs and React — it runs in browsers and Node alike.
  Node-only code belongs behind the `./node` subpath export.

## Golden parity

`tests/fixtures/golden/*.html` is recorded from the `md2pdf-web` preview
(jsdom DOM). `tests/golden.test.ts` re-renders every fixture through
`renderMarkdown` and compares normalized hast trees, so drift between the
web pipeline and this package fails CI.

When a change intentionally alters rendered output:

1. Regenerate the web goldens inside `md2pdf-web` with `GOLDEN_UPDATE=1`.
2. Copy the updated fixtures into `tests/fixtures/golden/` here.
3. Explain the output change in the pull request.

`pnpm-workspace.yaml` pins the whole unified/remark/rehype subgraph to the
exact versions `md2pdf-web` resolves — `^` ranges float to newer minors and
silently change output. Bump pins deliberately and always together with
regenerated goldens.

## CI and releases

A single GitHub Actions workflow lives in `.github/workflows/`:

- **ci** – on every push to `main` and every pull request: `pnpm lint`,
  `pnpm typecheck`, `pnpm test`.

There is no release workflow. Consumers depend on this package through git
tags (`github:md2pdf-platform/md2pdf-core#semver:^X.Y.Z`), so a release is a
tag:

```bash
git tag v1.2.3
git push origin v1.2.3
```

Bump `version` in `package.json` to match the tag in the same change.

## Reporting bugs and requesting features

Use the issue templates on GitHub. A good bug report includes a minimal
Markdown input that triggers the problem and the API entry point used
(`renderMarkdown`, a page CSS builder, the Node subpath, and so on).

## Security issues

Do not open a public issue for a vulnerability. See
[SECURITY.md](SECURITY.md) for the reporting process.
