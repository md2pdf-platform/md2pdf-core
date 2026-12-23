import { describe, expect, it } from 'vitest';
import type { Element } from 'hast';
import { defaultUrlTransform, markdownUrlTransform } from './url-transform';

const img: Element = {
  type: 'element',
  tagName: 'img',
  properties: {},
  children: [],
};
const anchor: Element = {
  type: 'element',
  tagName: 'a',
  properties: {},
  children: [],
};

describe('defaultUrlTransform', () => {
  it('keeps safe protocols and relative URLs', () => {
    expect(defaultUrlTransform('https://example.com')).toBe(
      'https://example.com',
    );
    expect(defaultUrlTransform('mailto:a@b.c')).toBe('mailto:a@b.c');
    expect(defaultUrlTransform('/path/to/page')).toBe('/path/to/page');
    expect(defaultUrlTransform('#frag')).toBe('#frag');
  });

  it('strips unsafe protocols', () => {
    expect(defaultUrlTransform('javascript:alert(1)')).toBe('');
    expect(defaultUrlTransform('data:text/html;base64,AAAA')).toBe('');
    expect(defaultUrlTransform('vbscript:x')).toBe('');
  });

  it('keeps values where the colon is not a protocol separator', () => {
    expect(defaultUrlTransform('foo/bar:baz')).toBe('foo/bar:baz');
    expect(defaultUrlTransform('a?b:c')).toBe('a?b:c');
    expect(defaultUrlTransform('a#b:c')).toBe('a#b:c');
  });
});

describe('markdownUrlTransform', () => {
  it('allows data:image on img src only', () => {
    expect(markdownUrlTransform('data:image/png;base64,AAAA', 'src', img)).toBe(
      'data:image/png;base64,AAAA',
    );
  });

  it('still strips data:image on non-img elements', () => {
    expect(
      markdownUrlTransform('data:image/png;base64,AAAA', 'src', anchor),
    ).toBe('');
    expect(
      markdownUrlTransform('data:image/png;base64,AAAA', 'href', img),
    ).toBe('');
  });

  it('strips non-image data URLs even on img src', () => {
    expect(markdownUrlTransform('data:text/html;base64,AAAA', 'src', img)).toBe(
      '',
    );
  });
});
