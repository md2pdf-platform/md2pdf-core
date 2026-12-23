# Raw HTML Compatibility Corpus

## Inline elements

Text with <b>bold</b>, <i>italic</i>, <em>emphasis</em>, <strong>strong</strong>,
<code>inline code</code>, <kbd>Ctrl</kbd>, <s>strike</s>, <u>underline</u>,
<mark>marked</mark>, <small>small</small>, <sub>sub</sub>, <sup>sup</sup>,
<abbr title="HyperText">HTML</abbr>, <cite>cite</cite>, <q>quote</q>.

## Span styling

<span style="color:#0984e3; font-weight:bold">styled span</span> and
<span class="custom-class">classed span</span>.

## Block elements

<blockquote>Blockquote raw</blockquote>

<details>
<summary>Expandable section</summary>
Hidden content here with **markdown inside**?
</details>

<div align="center">Centered div</div>

<table>
<tr><th>Raw</th><th>Table</th></tr>
<tr><td>a</td><td>b</td></tr>
</table>

## Media

<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" width="48" alt="pixel" />

<figure>
<img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==" alt="fig" />
<figcaption>Figure caption</figcaption>
</figure>

## Interactive/other

<a href="https://example.com" target="_blank">anchor</a> and
<br/> line break and <hr/> horizontal rule.

<input type="checkbox" checked /> raw checkbox

<video src="movie.mp4" controls></video>
<iframe src="https://example.com"></iframe>

## Security cases

<script>alert('xss')</script>
<a href="javascript:alert(1)">evil link</a>
<img src="x" onerror="alert(1)" />
<div style="background:url(javascript:alert(1))">css injection</div>
