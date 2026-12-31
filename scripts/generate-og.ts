import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { profile } from '../src/data/profile.ts';

const read = (path: string) => readFile(new URL(path, import.meta.url));
const geist = (await read('../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')).toString('base64');
const mark = (await read('../public/favicon.svg')).toString().match(/\sd="([^"]+)"/)![1];

const html = `<!doctype html>
<style>
  @font-face { font-family: Geist; src: url(data:font/woff2;base64,${geist}) format('woff2'); font-weight: 100 900; }
  * { margin: 0; }
  body { position: relative; width: 1200px; height: 630px; background: #fbfbfa; color: #191918; font-family: Geist; }
  svg { position: absolute; right: 0; top: 0; height: 630px; }
  h1, p { position: absolute; left: 80px; }
  h1 { left: 74px; top: 72px; font-size: 100px; font-weight: 600; line-height: 1; letter-spacing: -0.05em; }
  p { bottom: 76px; font-size: 34px; line-height: 1.35; letter-spacing: -0.02em; color: #5f5e5a; }
</style>
<h1>${profile.name.replace(' ', '<br>')}</h1>
<p>${profile.role}.<br>${profile.tagline}</p>
<svg viewBox="0 0 256 384"><path fill="#191918" d="${mark}"/></svg>`;

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
const screenshot = await page.screenshot();
await browser.close();
await sharp(screenshot).png({ palette: true }).toFile(new URL(`../public${profile.card.src}`, import.meta.url).pathname);
