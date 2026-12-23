import { describe, expect, it } from 'vitest';
import { embedKatexFonts, getDocumentCss } from './node';

describe('getDocumentCss', () => {
  it('returns a non-empty stylesheet containing vendor and authored rules', () => {
    const css = getDocumentCss();
    expect(css.length).toBeGreaterThan(1000);
    expect(css).toContain('.markdown-body');
    expect(css).toContain('.katex');
    expect(css).toContain('markdown-alert');
    expect(css).toContain('hljs');
  });

  it('is cached across calls', () => {
    expect(getDocumentCss()).toBe(getDocumentCss());
  });
});

describe('embedKatexFonts', () => {
  it('embeds woff2 font URLs as data URIs by default', () => {
    const css =
      '@font-face{font-family:KaTeX;src:url(fonts/KaTeX_Main-Regular.woff2) format("woff2")}';
    const result = embedKatexFonts(css);
    expect(result.embedded).toBe(1);
    expect(result.failed).toBe(0);
    expect(result.css).toContain('data:font/woff2;base64,');
    expect(result.css).not.toContain('url(fonts/');
  });

  it('embeds ttf fonts when requested', () => {
    const css = 'src: url(./fonts/KaTeX_Main-Regular.ttf) format("truetype")';
    const result = embedKatexFonts(css, { formats: ['ttf'] });
    expect(result.embedded).toBe(1);
    expect(result.css).toContain('data:font/ttf;base64,');
  });

  it('leaves URLs untouched and counts failures for missing files', () => {
    const css = 'src: url(fonts/Does_Not_Exist.woff2)';
    const result = embedKatexFonts(css);
    expect(result.embedded).toBe(0);
    expect(result.failed).toBe(1);
    expect(result.css).toBe(css);
  });

  it('returns the input unchanged when no font URLs match', () => {
    const css = 'body { color: red; }';
    const result = embedKatexFonts(css);
    expect(result).toEqual({ css, embedded: 0, failed: 0 });
  });

  it('skips extensions outside the requested formats', () => {
    const css = 'src: url(fonts/KaTeX_Main-Regular.woff2)';
    const result = embedKatexFonts(css, { formats: ['ttf'] });
    expect(result.embedded).toBe(0);
    expect(result.css).toBe(css);
  });
});
