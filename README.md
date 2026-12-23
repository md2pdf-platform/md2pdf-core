# md2pdf-core

Isomorphic shared core for the md2pdf platform (`@md2pdf/core`): the Markdown
dialect (remark/rehype plugins), HTML document assembly, page CSS builders,
and Mermaid rendering shared by `md2pdf-web` and `md2pdf-cli` through git-tag
semver dependencies.

## Status

Scaffold stage — implementation follows the platform megaplan. Planned layout:
`src/index.ts` (isomorphic API), `src/node.ts` (Node-only API), `src/pipeline/`,
`src/plugins/`, `src/render/`, `src/css/`, `src/page/`, `tests/`.

## License

MIT
