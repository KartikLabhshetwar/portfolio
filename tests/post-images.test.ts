import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { expect, it } from 'vitest';
import { parse } from 'yaml';
import { profile } from '../src/data/profile';
import { projects } from '../src/data/projects';

const root = fileURLToPath(new URL('..', import.meta.url));

it('ships a 1200x630 link preview matching its extension for the site and every post that sets one', async () => {
  const images = readdirSync(`${root}/src/content/blog`)
    .map((slug) => parse(readFileSync(`${root}/src/content/blog/${slug}/index.mdoc`, 'utf8').split(/^---\s*$/m)[1]!).image)
    .filter(Boolean);
  expect(images).toContain('/blog/assume-the-agent-is-wrong/og.jpg');
  for (const image of [profile.card.src, ...images]) {
    const { format, width, height } = await sharp(`${root}/public${image}`).metadata();
    expect({ format, width, height }).toEqual({ format: image.endsWith('.png') ? 'png' : 'jpeg', width: 1200, height: 630 });
  }
});

it('gives every project a unique id, a link, and an image that exists', async () => {
  expect(new Set(projects.map((project) => project.id)).size).toBe(projects.length);
  for (const project of projects) {
    expect(project.liveLink ?? project.githubLink, project.id).toMatch(/^https:/);
    expect((await sharp(`${root}/public${project.image}`).metadata()).format, project.id).toBe('webp');
  }
});
