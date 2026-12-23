import { describe, expect, it } from 'vitest';
import { buildStandaloneHtmlDocument } from './document';

describe('buildStandaloneHtmlDocument', () => {
  it('wraps body HTML in a full document with inlined CSS', () => {
    const html = buildStandaloneHtmlDocument({
      title: 'My Doc',
      bodyHtml: '<h1>Hello</h1>',
      cssText: 'body { color: red; }',
    });
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('<title>My Doc</title>');
    expect(html).toContain('<style>body { color: red; }</style>');
    expect(html).toContain(
      '<main class="markdown-body" style="max-width: 980px; margin: 0 auto; padding: 2rem;"><h1>Hello</h1></main>',
    );
  });

  it('adds a lang attribute when provided', () => {
    const html = buildStandaloneHtmlDocument({
      title: 'Doc',
      bodyHtml: '',
      cssText: '',
      lang: 'ru',
    });
    expect(html).toContain('<html lang="ru">');
  });

  it('omits the lang attribute when absent', () => {
    const html = buildStandaloneHtmlDocument({
      title: 'Doc',
      bodyHtml: '',
      cssText: '',
    });
    expect(html).toContain('<html><head>');
  });

  it('escapes HTML-significant characters in the title and lang', () => {
    const html = buildStandaloneHtmlDocument({
      title: 'A <b> & "c"',
      bodyHtml: '',
      cssText: '',
      lang: 'en" onclick="x',
    });
    expect(html).toContain('<title>A &lt;b&gt; &amp; &quot;c&quot;</title>');
    expect(html).toContain('lang="en&quot; onclick=&quot;x"');
    expect(html).not.toContain('<b>');
  });

  it('injects extraHead markup verbatim', () => {
    const html = buildStandaloneHtmlDocument({
      title: 'Doc',
      bodyHtml: '',
      cssText: '',
      extraHead: '<link rel="x" />',
    });
    expect(html).toContain('<link rel="x" />\n</head>');
  });
});
