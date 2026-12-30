import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { COLORS, extensionIconSvg, logoSvg, markPaths, PUBLIC, REPO, smallTileSvg, tileSvg } from './assets/brand';

// Writes the brand files in apps/web/public: logo.svg, favicon.svg, favicon.ico, apple-touch-icon.png,
// icon-512.png (for lists and directories) and og.png (the link preview), and the extension's icon, apps/mcp-server/icon.png.
// Run with `npm run assets`.
mkdirSync(PUBLIC, { recursive: true });
writeFileSync(path.join(PUBLIC, 'logo.svg'), logoSvg());
writeFileSync(path.join(PUBLIC, 'favicon.svg'), tileSvg());

const font = readFileSync(path.join(PUBLIC, 'fonts/geist-latin-variable.woff2')).toString('base64');
const fontFace = `@font-face{font-family:'Geist';src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:100 900}`;
const mark = (size: number) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24">${markPaths()}</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

/** An ink square with the mark in the middle; the system rounds the corners itself. */
async function tile(size: number, markSize: number, file: string) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<body style="margin:0;background:${COLORS.text};display:grid;place-items:center;width:${size}px;height:${size}px">${mark(markSize)}</body>`,
  );
  writeFileSync(path.join(PUBLIC, file), await page.screenshot({ type: 'png' }));
}

async function svgToPng(svg: string, size: number) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${svg}`);
  return page.screenshot({ type: 'png', omitBackground: true });
}

/** An .ico file: the header, one 16-byte directory entry per image, then the PNGs themselves. */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2); // the type: an icon
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    head.writeUInt8(size, entry);
    head.writeUInt8(size, entry + 1);
    head.writeUInt16LE(1, entry + 4); // colour planes
    head.writeUInt16LE(32, entry + 6); // bits per pixel
    head.writeUInt32LE(png.length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([head, ...images.map((image) => image.png)]);
}

writeFileSync(
  path.join(PUBLIC, 'favicon.ico'),
  ico([
    { size: 16, png: await svgToPng(smallTileSvg(), 16) },
    { size: 32, png: await svgToPng(tileSvg(), 32) },
  ]),
);
await tile(180, 112, 'apple-touch-icon.png');
await tile(512, 320, 'icon-512.png');
writeFileSync(path.join(REPO, 'apps/mcp-server/icon.png'), await svgToPng(extensionIconSvg(), 512));

// Open Graph image: the first screen of the site in short. The name and the tagline on gray, and the dark window with
// three steps of the example over the lower edge. No screenshots, no people.
await page.setViewportSize({ width: 1200, height: 630 });
const step = (text: string, who: string, look: string) => `<div><p>${text}</p><span style="${look}">${who}</span></div>`;
await page.setContent(`<style>${fontFace}
  body{margin:0;box-sizing:border-box;width:1200px;height:630px;padding:60px 72px 0;background:${COLORS.bg};display:flex;flex-direction:column;justify-content:space-between;font-family:'Geist';-webkit-font-smoothing:antialiased;color:${COLORS.text};font-weight:650}
  .name{display:flex;align-items:center;gap:18px;font-size:52px;letter-spacing:-0.025em;line-height:1}
  .name svg{margin-left:-12px;overflow:visible}
  .tag{font-size:116px;letter-spacing:-0.045em;line-height:1}
  .window{display:grid;grid-template-columns:repeat(3,1fr);border-radius:28px 28px 0 0;background:${COLORS.inkRaised};color:${COLORS.onInk};font-weight:450;font-size:27px;line-height:1.2}
  .window div{padding:26px 32px 30px;border-left:1px solid ${COLORS.inkLine}}
  .window div:first-child{border:0}
  p{margin:0 0 18px}
  span{display:inline-block;padding:7px 20px 8px;border:2.5px solid transparent;border-radius:99px;font-size:25px;font-weight:550}
</style><body><div class="name"><svg width="76" height="76" viewBox="0 0 24 24">${markPaths(true)}</svg>Memigo</div><div class="tag">Your AI remembers<br>how you work</div><div class="window">${step('Pull the numbers', 'Agent helps', `border-color:${COLORS.accent};color:${COLORS.accent}`)}${step('Read my notes', 'You do it', `background:${COLORS.inkLine}`)}${step('Write the report', 'Agent does it', `background:${COLORS.accent};color:${COLORS.onAccent}`)}</div></body>`);
await page.evaluate(() => document.fonts.ready);
writeFileSync(path.join(PUBLIC, 'og.png'), await page.screenshot({ type: 'png' }));
await browser.close();
console.log('Brand assets written to apps/web/public, and the extension icon to apps/mcp-server');
