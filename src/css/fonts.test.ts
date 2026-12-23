import { describe, expect, it } from 'vitest';
import { collectFontUrls, FONT_EXTENSIONS } from './fonts';

describe('collectFontUrls', () => {
  it('extracts font URLs in order of first appearance', () => {
    const css = `
      src: url(fonts/A.woff2) format("woff2");
      src: url('fonts/B.ttf') format("truetype");
      src: url("fonts/C.woff");
    `;
    expect(collectFontUrls(css)).toEqual([
      'fonts/A.woff2',
      'fonts/B.ttf',
      'fonts/C.woff',
    ]);
  });

  it('deduplicates repeated URLs', () => {
    const css = 'url(a.woff2) url(a.woff2) url(b.woff2)';
    expect(collectFontUrls(css)).toEqual(['a.woff2', 'b.woff2']);
  });

  it('ignores non-font URLs and unknown extensions', () => {
    const css = `
      background: url(img/bg.png);
      src: url(fonts/x.eot) format("embedded-opentype");
      src: url(fonts/y.otf);
      src: url(fonts/z.svg#font);
    `;
    expect(collectFontUrls(css)).toEqual(['fonts/x.eot', 'fonts/y.otf']);
  });

  it('matches extensions case-insensitively', () => {
    expect(collectFontUrls('url(FONT.WOFF2)')).toEqual(['FONT.WOFF2']);
  });

  it('filters by requested extensions', () => {
    const css = 'url(a.woff2) url(b.ttf) url(c.woff)';
    expect(collectFontUrls(css, ['ttf'])).toEqual(['b.ttf']);
  });

  it('returns an empty list for CSS without font URLs', () => {
    expect(collectFontUrls('body { margin: 0; }')).toEqual([]);
  });

  it('exposes the known font extensions', () => {
    expect(FONT_EXTENSIONS).toContain('woff2');
    expect(FONT_EXTENSIONS).toContain('ttf');
  });
});
