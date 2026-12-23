# API Notes

## Endpoints

`GET /v1/users` — list users. `POST /v1/users` — create.
Escape test: `a:b` and `12:30` times, plus :: escapes.

Inline directives: :note[read this] and :warning[careful] appear inline.

> [!CAUTION]
> Deprecated: use v2 endpoints.

:::important{#migration .wide}
Migration window closes **2026-12-31**.
:::

==marked text== and =r=red mark== and ==**bold mark**==.

Superscript^2^ and subscript~2~ and strikethrough ~~old~~.

[TOC "Endpoints"]

\pagebreak

## Errors

| Code | Meaning |
| ---- | ------- |
| 400  | Bad request |
| 401  | Unauthorized |

Task list:

- [ ] Write docs
- [x] Ship API
