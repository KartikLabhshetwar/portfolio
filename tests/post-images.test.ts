import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { expect, it } from 'vitest';
import { parse } from 'yaml';

const root = fileURLToPath(new URL('..', import.meta.url));

it('ships a 1200x630 link preview matching its extension for every post that sets one', async () => {
  const images = readdirSync(`${root}/src/content/blog`)
    .map((slug) => parse(readFileSync(`${root}/src/content/blog/${slug}/index.mdoc`, 'utf8').split(/^---\s*$/m)[1]!).image)
    .filter(Boolean);
  expect(images).toContain('/blog/assume-the-agent-is-wrong/og.jpg');
  for (const image of images) {
    const { format, width, height } = await sharp(`${root}/public${image}`).metadata();
    expect({ format, width, height }).toEqual({ format: image.endsWith('.png') ? 'png' : 'jpeg', width: 1200, height: 630 });
  }
});
