import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { logoSvg, MARK } from '../../../scripts/assets/brand';

const WEB = path.resolve(import.meta.dirname, '..');
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return /demo-data/.test(name) ? [] : files(full);
    return /\.(tsx?|css)$/.test(name) ? [full] : [];
  });
const sources = [...files(path.join(WEB, 'src')), ...['index.html', 'install.html', '404.html', 'app/index.html'].map((f) => path.join(WEB, f))];
const tokens = readFileSync(path.join(WEB, 'src/styles/tokens.css'), 'utf8');
const token = (name: string) => new RegExp(`--${name}:\\s*([^;]+);`).exec(tokens)?.[1]?.trim();

describe('the design system (DESIGN.md)', () => {
  it('uses gold only as a fill: text, borders, rings and focus in its hue use accent-ink', () => {
    const asText = /\b(?:text|border|outline|ring|decoration|stroke)-accent(?![-\w])|accent-\[var\(--accent\)\]|(?<![-\w])color:\s*var\(--accent\)/;
    const offenders = sources.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .map((line, i) => (asText.test(line) ? `${path.relative(WEB, file)}:${i + 1}: ${line.trim().slice(0, 100)}` : null))
        .filter((x): x is string => x !== null),
    );
    expect(offenders).toEqual([]);
  });

  it('has one bright accent with ink on it, and a text shade of the same hue', () => {
    expect(token('accent')).toBe('#edc35c');
    expect(token('on-accent')).toBe(token('text'));
    expect(token('ink')).toBe(token('text'));
    expect(token('accent-ink')).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('has one gray ground, and the browser bar of every page has its colour', () => {
    expect(token('bg')).toBe('#e0e0de');
    for (const page of ['index.html', 'install.html', 'app/index.html']) {
      expect(readFileSync(path.join(WEB, page), 'utf8'), page).toContain(`<meta name="theme-color" content="${token('bg')}" />`);
    }
  });

  it('names every colour of tokens.css in the brand book, and no other', () => {
    const book = readFileSync(path.join(WEB, 'DESIGN.md'), 'utf8');
    const colours = (text: string) => [...new Set((text.match(/#[0-9a-fA-F]{6}\b/g) ?? []).map((c) => c.toLowerCase()))].sort();
    expect(colours(book)).toEqual(colours(tokens));
  });

  it('loads one self-hosted font, Geist, and preloads it on the pages that use it first', () => {
    const theme = readFileSync(path.join(WEB, 'src/styles/theme.css'), 'utf8');
    expect(theme.match(/@font-face/g)).toHaveLength(1);
    expect(theme).toContain("url('/fonts/geist-latin-variable.woff2')");
    for (const page of ['index.html', 'install.html']) {
      expect(readFileSync(path.join(WEB, page), 'utf8')).toContain('<link rel="preload" href="/fonts/geist-latin-variable.woff2"');
    }
    expect(token('f-sans')).toMatch(/^'Geist',/);
  });

  it('animates only for people who have not asked for less motion', () => {
    for (const name of ['landing.css', 'brand.css', 'app.css']) {
      const style = readFileSync(path.join(WEB, 'src/styles', name), 'utf8');
      const outside = style.replace(/^@media [^{]*\(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}\n/gm, '');
      expect(style, name).not.toBe(outside);
      expect(outside, name).not.toMatch(/animation(?:-name)?\s*:|navigation: auto/);
    }
  });

  it('has one gold button for the primary action, on the site and in the app, and nobody paints another', () => {
    for (const page of ['index.html', 'install.html', '404.html']) expect(readFileSync(path.join(WEB, page), 'utf8'), page).not.toMatch(/bg-accent(?!-soft)/);
    expect(readFileSync(path.join(WEB, 'src/styles/landing.css'), 'utf8')).toMatch(/\.btn-main \{\s*border-color: var\(--edge\);\s*background: var\(--accent\);\s*color: var\(--on-accent\);/);
    const gold = files(path.join(WEB, 'src/app')).filter((file) => /\bbg-accent(?![-\w])/.test(readFileSync(file, 'utf8')));
    expect(gold.map((file) => path.relative(WEB, file))).toEqual(['src/app/components/ui/button.tsx']);
  });

  it('draws the panel, the logo and the marks from one file on the site and in the app', () => {
    const style = (name: string) => readFileSync(path.join(WEB, 'src/styles', name), 'utf8');
    for (const name of ['panel', 'mark', 'pill', 'track', 'tree']) expect(style('brand.css'), name).toMatch(new RegExp(`^\\.${name} \\{`, 'm'));
    for (const name of ['landing.css', 'app.css']) {
      expect(style(name), name).toContain("@import './brand.css';");
      expect(style(name), name).not.toMatch(/^\.(?:panel|mark|num|pill|track|tree)(?: i)? \{/m);
    }
  });

  it('draws one logo everywhere: the generated file, the app and both static pages', () => {
    expect(readFileSync(path.join(WEB, 'public/logo.svg'), 'utf8')).toBe(logoSvg());
    for (const file of ['src/app/components/Logo.tsx', 'index.html', 'install.html']) {
      const source = readFileSync(path.join(WEB, file), 'utf8');
      for (const shape of Object.values(MARK)) expect(source, file).toContain(shape);
    }
  });
});
