# Adversarial cases

## Sub/sup false positives

x^2 + y^2 are equations not sup. Paths ~/.config and ~/.bashrc untouched.
Real: x^2^ is sup, H~2~O is sub. Empty ^^ and ~~ not sub/sup.
A~b c~ no. ^has space inside^ no.

## Tilde edge cases

~~double is strike~~ vs ~single is sub~. ~~~triple~~~.

## Alerts edge

> [!note] lowercase marker
> lowercase body.

> [!UNKNOWN]
> Not an alert, plain quote.

## Directives edge

::pagebreak leaf form.

:::note[Label with **bold**]
Rich label.
:::

::::note
Four colons, longer fence.
::::

## TOC depth

# H1a
#### H4 excluded
## H2a
### H3a
###### H6 excluded

[TOC]

## Footnotes edge

Undefined ref[^missing] stays literal.[^missing-no-def]

## HTML edge

<script>alert(1)</script>
<a href="javascript:alert(1)">bad link</a>
<img src="data:text/html;base64,PHNjcmlwdD4=" alt="x" />

## Misc

Setext heading
--------------

Nested ***bold italic*** and `code with ~~tilde~~`.

> Quote with [TOC] inside quote, not a real TOC.
