/**
 * Font file extensions recognized inside CSS `url(...)` references.
 */
export const FONT_EXTENSIONS = ['woff2', 'woff', 'ttf', 'otf', 'eot'] as const;

export type FontExtension = (typeof FONT_EXTENSIONS)[number];

const URL_PATTERN = /url\(\s*["']?([^"')]+)["']?\s*\)/g;

/**
 * Extracts the unique `url(...)` targets in a stylesheet that point at font
 * files. Matching is by file extension, case-insensitive.
 *
 * @param cssText stylesheet text to scan.
 * @param extensions font extensions to accept; defaults to all known ones.
 * @returns deduplicated URL targets in order of first appearance.
 */
export function collectFontUrls(
  cssText: string,
  extensions: readonly string[] = FONT_EXTENSIONS,
): string[] {
  const allowed = new Set(extensions.map((ext) => ext.toLowerCase()));
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const match of cssText.matchAll(URL_PATTERN)) {
    const target = match[1];
    const dot = target.lastIndexOf('.');
    if (dot === -1) continue;
    const ext = target.slice(dot + 1).toLowerCase();
    if (!allowed.has(ext) || seen.has(target)) continue;
    seen.add(target);
    urls.push(target);
  }

  return urls;
}
