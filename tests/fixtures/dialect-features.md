---
title: Dialect Feature Corpus
author: PoC
---

# Main Heading

[TOC "In this document"]

## GFM

| Feature | Supported |
| ------- | --------- |
| Tables  | yes       |

- [x] task done
- [ ] task todo
- ~~strikethrough~~
- autolink https://github.com/overklassniy/md2pdf

Footnote ref.[^1] And rereferenced[^1] again.

[^1]: footnote text

## Alerts

> [!NOTE]
> Note body.

> [!TIP]
> Tip body.

> [!IMPORTANT]
> Important body.

> [!WARNING]
> Warning body.

> [!CAUTION "Careful here"]
> Custom quoted title.

## Math

Inline $E = mc^2$ math.

$$
\frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

## Extended

==Highlighted==, H~2~O, E = mc^2^, emoji :rocket: :tada:

Term
: Definition list item.

## Directives

:::note
A note container.
:::

:::tip[Custom title]
Titled tip.
:::

:::warning
Multi-paragraph warning.

Second paragraph.
:::

:::custombox
Generic directive.
:::

## Code

```javascript
function hello() {
  console.log('World!');
}
```

## Raw HTML

Text with <span style="color:#0984e3">inline HTML</span> here.

<blockquote>Block HTML quote</blockquote>

<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" width="48" alt="pixel" />

## Smart punctuation

"quotes" -- dashes --- ellipsis...

\newpage

## After break

Trailing section.
