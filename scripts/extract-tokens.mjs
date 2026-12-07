#!/usr/bin/env node
// extract-tokens.mjs — design tokens from computed styles of a URL or local build.
//
//   node scripts/extract-tokens.mjs <url|path> [--out <dir>] [--width 1440] [--json]
//
// Automates analysis axes 2 (type), 3 (colour), 4 (spacing), 5 (shape), 6 (depth), 9 (motion):
// fonts actually loaded (and their files), type scale with step ratio, line-height and tracking by
// size, colours by area and by text volume (with OKLCH), accent hues, radii, borders, shadows,
// transition durations/easings, keyframes, section padding, gutter, page map and voice samples.
// capture.mjs already runs this; use this script alone for a quick read or for your own build.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch, robotsAllowed, settle, scrollThrough, parseArgs, resolveTarget, UA, slugFromUrl } from './lib/browser.mjs';
import { INIT_SCRIPT, collectInPage, summarize, toMarkdown } from './lib/extract.mjs';

const args = parseArgs();
if (!args._[0]) {
  console.error('usage: node scripts/extract-tokens.mjs <url|path> [--out dir] [--width 1440] [--json]');
  process.exit(1);
}
const { url, close } = await resolveTarget(args._[0]);
const robots = await robotsAllowed(url);
if (!robots.allowed) {
  console.error(`tasteful: skipped ${url}: ${robots.note}`);
  process.exit(3);
}
const width = +(args.width || 1440);
const browser = await launch();
const ctx = await browser.newContext({ viewport: { width, height: 900 }, userAgent: UA });
await ctx.addInitScript(INIT_SCRIPT);
const page = await ctx.newPage();
try {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
} catch {}
await settle(page);
await scrollThrough(page);
await page.evaluate(() => scrollTo(0, 0));
await page.waitForTimeout(600);
const summary = summarize(await page.evaluate(collectInPage));
const id = slugFromUrl(url);
if (args.out) {
  mkdirSync(args.out, { recursive: true });
  writeFileSync(join(args.out, 'tokens.json'), JSON.stringify(summary, null, 2));
  writeFileSync(join(args.out, 'tokens.md'), toMarkdown(summary, { id, url }));
  console.log(`tokens → ${args.out}`);
} else console.log(args.json ? JSON.stringify(summary, null, 2) : toMarkdown(summary, { id, url }));
await browser.close();
await close();
