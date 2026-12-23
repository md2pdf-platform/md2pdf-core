# Edge Cases

Alert edge: marker with =mark= inside title stays literal:

> [!NOTE "has =mark= inside"]
> This whole quote stays a quote? No — markup chars inside the quoted
> title are fine (= is not markup); only `*`, `` ` `` etc. break it.

Directives in odd spots:

::::deep
::::deeper
:::leaf-body
content
:::
::::
::::

Unclosed directive eats the rest — do not put content after it in real docs.
This line is inside the unclosed container if the above were unclosed;
here all containers are properly closed.

Math edge: $a$b$c$ and $$x$$ inline display.

Escapes: \*not em\* \[not link\] \\ backslash.

Entity: &amp; &lt; &copy; &#169;

Setext heading
--------------

Another one
============

> [!TIP]
> > nested quote inside alert

A plain blockquote stays a quote:

> just quoted text
> spanning two lines

- item with ^sup^ and ~sub~ and ==mark==
  - nested item

1) ordered paren
2) second

---

Final paragraph with :smile: emoji and :100:.
