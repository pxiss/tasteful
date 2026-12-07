#!/usr/bin/env node
// contact-sheet.mjs — tile many screenshots into one or more sheets so they can be reviewed at a glance.
//
//   node scripts/contact-sheet.mjs <dir-or-images...> --out sheet.png [--cols 3] [--width 1800] [--per 12] [--labels]
//
// Used to look at a capture's scroll frames in one image, and to hand a blind reviewer a compact
// set of screenshots. Writes sheet.png, or sheet-1.png, sheet-2.png… when there are more than --per images.
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join, extname, resolve, basename } from 'node:path';
import { launch, parseArgs } from './lib/browser.mjs';

const args = parseArgs();
let imgs = [];
for (const p of args._) {
  const abs = resolve(p);
  if (statSync(abs).isDirectory()) imgs.push(...readdirSync(abs).filter((f) => /\.(png|jpe?g|webp)$/i.test(f)).sort().map((f) => join(abs, f)));
  else imgs.push(abs);
}
if (!imgs.length || !args.out) {
  console.error('usage: node scripts/contact-sheet.mjs <dir|images...> --out sheet.png [--cols 3] [--width 1800] [--per 12] [--labels]');
  process.exit(1);
}
const cols = +(args.cols || 3), width = +(args.width || 1800), per = +(args.per || 12);
const browser = await launch();
const page = await browser.newPage({ viewport: { width, height: 800 } });
const chunks = [];
for (let i = 0; i < imgs.length; i += per) chunks.push(imgs.slice(i, i + per));
for (const [n, chunk] of chunks.entries()) {
  const cells = chunk.map((f) => {
    const mime = extname(f).toLowerCase() === '.png' ? 'image/png' : extname(f).toLowerCase() === '.webp' ? 'image/webp' : 'image/jpeg';
    return `<figure><img src="data:${mime};base64,${readFileSync(f).toString('base64')}">${args.labels ? `<figcaption>${basename(f)}</figcaption>` : ''}</figure>`;
  });
  await page.setContent(`<style>body{margin:0;background:#202020}main{display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px}
figure{margin:0}img{width:100%;display:block}figcaption{font:12px ui-monospace,monospace;color:#bbb;padding:3px 2px}</style><main>${cells.join('')}</main>`);
  await page.waitForTimeout(300);
  const out = chunks.length > 1 ? args.out.replace(/(\.\w+)$/, `-${n + 1}$1`) : args.out;
  await page.screenshot({ path: out, fullPage: true });
  console.log(out);
}
await browser.close();
