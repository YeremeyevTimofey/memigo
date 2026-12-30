import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const PUBLIC = path.join(REPO, 'apps/web/public');

/** Reads a colour from tokens.css, so assets and UI cannot drift apart. */
function token(name: string): string {
  const css = readFileSync(path.join(REPO, 'apps/web/src/styles/tokens.css'), 'utf8');
  const m = new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`).exec(css);
  if (!m) throw new Error(`token --${name} not found`);
  return m[1]!.toLowerCase();
}

export const COLORS = {
  bg: token('bg'),
  surface: token('surface'),
  quiet: token('quiet'),
  text: token('text'),
  muted: token('text-muted'),
  border: token('border'),
  accent: token('accent'),
  accentHover: token('accent-hover'),
  onAccent: token('on-accent'),
  cream: token('cream'),
  link: token('link'),
  ink: token('ink'),
  inkRaised: token('ink-raised'),
  inkLine: token('ink-line'),
  onInk: token('on-ink'),
};

/**
 * The mark (DESIGN.md, Logo): a gold bookmark with a face, the friend who remembers how you work.
 * Flat fills on a 24px grid. On a light ground it has a thin ink outline, on a dark one it has none. Logo.tsx, index.html and install.html draw the same
 * paths inline; apps/web/test/design.test.ts checks that they match.
 */
export const MARK = {
  body: 'M7 2h10a3 3 0 0 1 3 3v15.6c0 1.1-1.2 1.7-2.1 1.1L12 17.6l-5.9 4.1C5.2 22.3 4 21.7 4 20.6V5a3 3 0 0 1 3-3z',
  eyes: 'M7.7 8.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0zM13.7 8.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0z',
  smile: 'M8.54 12.085A4.514 4.514 0 0 0 15.46 12.085A.6.6 0 0 0 14.54 11.315A3.314 3.314 0 0 1 9.46 11.315A.6.6 0 0 0 8.54 12.085z',
};

/** Gold with an ink face. `outline` is for a light ground; the same width as .mark-body in brand.css. */
export const markPaths = (outline = false): string =>
  `<path fill="${COLORS.accent}"${outline ? ` stroke="${COLORS.ink}" stroke-width="0.9" stroke-linejoin="round"` : ''} d="${MARK.body}"/><path fill="${COLORS.onAccent}" d="${MARK.eyes}${MARK.smile}"/>`;

export const logoSvg = (): string => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">${markPaths(true)}</svg>\n`;

/** The mark on an ink tile. */
export const tileSvg = (): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${COLORS.text}"/><g transform="translate(4 4)">${markPaths()}</g></svg>\n`;

/** The same tile redrawn on the 16px grid: whole pixels, and eyes only, because a smile blurs at this size. */
export const smallTileSvg = (): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><rect width="16" height="16" rx="3.5" fill="${COLORS.text}"/><path fill="${COLORS.accent}" d="M4 2h8a1 1 0 0 1 1 1v11h-1l-4-3-4 3H3V3a1 1 0 0 1 1-1z"/><path fill="${COLORS.text}" d="M5 5h2v2H5zM9 5h2v2H9z"/></svg>\n`;

/**
 * The icon of the extension in Claude Desktop. Claude puts it on a tile of its own, dark or light with its theme, so it
 * brings none: the mark alone, nearly as large as the picture, and the outline that holds it on a light tile.
 */
export const extensionIconSvg = (): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0.5 0.5 23 23">${markPaths(true)}</svg>\n`;
