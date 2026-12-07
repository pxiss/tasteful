#!/usr/bin/env node
// find-photos.mjs — search free-licence photo banks, download candidates, then fetch the chosen ones
// at full resolution with credits.
//
//   1) search:  node scripts/find-photos.mjs "<query>" [--count 12] [--orientation landscape|portrait|square]
//                    [--color <name>] [--providers unsplash,pexels,pixabay,openverse] [--out assets/photos/_candidates]
//   2) pick:    node scripts/find-photos.mjs --pick <id,id,...> [--from assets/photos/_candidates] [--dest assets/photos]
//
// Keys come from environment variables; providers without a key are skipped:
//   UNSPLASH_ACCESS_KEY  (unsplash.com/developers)   PEXELS_API_KEY (pexels.com/api)   PIXABAY_API_KEY (pixabay.com/api/docs)
// Openverse (openverse.org, CC-licensed, filtered to commercial + modification) needs no key and is the fallback.
//
// Search writes candidates.json + contact.html (open it, or make a sheet with contact-sheet.mjs) with
// medium-size previews. --pick downloads the largest useful size (long edge 2400–3200px), appends to
// <dest>/CREDITS.md and, for Unsplash, pings the download endpoint as their API terms require.
// Curate before picking: one art direction (light, temperature, framing, grain), no embedded text,
// no third-party logos, no watermarks, no staged stock poses, no public figures.
import { mkdirSync, writeFileSync, readFileSync, existsSync, appendFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from './lib/browser.mjs';

const args = parseArgs();
const UA = { 'user-agent': 'tasteful-skill/1.0 (photo search)' };

async function getJSON(url, headers = {}, timeout = 20000) {
  const res = await fetch(url, { headers: { ...UA, ...headers }, signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url.split('?')[0]}`);
  return res.json();
}
async function download(url, file, headers = {}) {
  const res = await fetch(url, { headers: { ...UA, ...headers }, signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw new Error(`${res.status} downloading ${url}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

// Read pixel size from a JPEG/PNG/WebP buffer (no dependencies).
function imageSize(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 12, 16) === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return null;
}

const providers = {
  async unsplash(q, { count, orientation, color }) {
    const key = process.env.UNSPLASH_ACCESS_KEY;
    if (!key) return null;
    const p = new URLSearchParams({ query: q, per_page: String(Math.min(count, 30)), content_filter: 'high' });
    if (orientation) p.set('orientation', orientation === 'square' ? 'squarish' : orientation);
    if (color) p.set('color', color);
    const j = await getJSON(`https://api.unsplash.com/search/photos?${p}`, { authorization: `Client-ID ${key}` });
    return j.results.map((r) => ({
      id: `unsplash-${r.id}`, provider: 'unsplash', w: r.width, h: r.height, alt: r.alt_description || r.description || '',
      preview: r.urls.small, full: `${r.urls.raw}&w=3000&q=85&fm=jpg&fit=max`, page: r.links.html,
      author: r.user.name, authorUrl: `${r.user.links.html}?utm_source=tasteful&utm_medium=referral`,
      licence: 'Unsplash License', downloadPing: r.links.download_location, color: r.color,
    }));
  },
  async pexels(q, { count, orientation, color }) {
    const key = process.env.PEXELS_API_KEY;
    if (!key) return null;
    const p = new URLSearchParams({ query: q, per_page: String(Math.min(count, 40)) });
    if (orientation) p.set('orientation', orientation);
    if (color) p.set('color', color);
    const j = await getJSON(`https://api.pexels.com/v1/search?${p}`, { authorization: key });
    return j.photos.map((r) => ({
      id: `pexels-${r.id}`, provider: 'pexels', w: r.width, h: r.height, alt: r.alt || '', preview: r.src.medium,
      full: r.src.original, page: r.url, author: r.photographer, authorUrl: r.photographer_url, licence: 'Pexels License', color: r.avg_color,
    }));
  },
  async pixabay(q, { count, orientation, color }) {
    const key = process.env.PIXABAY_API_KEY;
    if (!key) return null;
    const p = new URLSearchParams({ key, q, image_type: 'photo', per_page: String(Math.max(3, Math.min(count, 200))), safesearch: 'true' });
    if (orientation && orientation !== 'square') p.set('orientation', orientation === 'portrait' ? 'vertical' : 'horizontal');
    if (color) p.set('colors', color);
    const j = await getJSON(`https://pixabay.com/api/?${p}`);
    return j.hits.map((r) => ({
      id: `pixabay-${r.id}`, provider: 'pixabay', w: r.imageWidth, h: r.imageHeight, alt: r.tags, preview: r.webformatURL,
      full: r.largeImageURL, page: r.pageURL, author: r.user, authorUrl: `https://pixabay.com/users/${r.user}-${r.user_id}/`, licence: 'Pixabay Content License',
    }));
  },
  async openverse(q, { count, orientation }) {
    // Openverse's index is smaller than the commercial banks: relax filters, then words, until something comes back.
    const attempt = async (query, withAspect) => {
      const p = new URLSearchParams({ q: query, page_size: String(Math.min(count * 2, 20)), license_type: 'commercial,modification', category: 'photograph', mature: 'false' });
      if (withAspect && orientation) p.set('aspect_ratio', orientation === 'landscape' ? 'wide' : orientation === 'portrait' ? 'tall' : 'square');
      try {
        return await getJSON(`https://api.openverse.org/v1/images/?${p}`, {}, 45000);
      } catch (e) {
        console.error(`openverse: ${e.message} (query "${query}")`);
        return { results: [] };
      }
    };
    const words = q.split(/\s+/);
    let j = { results: [] };
    for (let n = words.length; n >= 1 && j.results.length < 3; n--) {
      j = await attempt(words.slice(0, n).join(' '), true);
      if (j.results.length < 3) j = await attempt(words.slice(0, n).join(' '), false);
    }
    return j.results.filter((r) => !r.license.startsWith('by-nd')).map((r) => ({
      id: `openverse-${r.id.slice(0, 8)}`, provider: 'openverse', w: r.width, h: r.height, alt: r.title || '',
      preview: r.thumbnail || r.url, full: r.url, page: r.foreign_landing_url, author: r.creator || 'unknown', authorUrl: r.creator_url || r.foreign_landing_url,
      licence: r.license === 'cc0' ? 'CC0 1.0' : r.license === 'pdm' ? 'Public Domain Mark' : `CC ${r.license.toUpperCase()} ${r.license_version || ''}`.trim(), licenceUrl: r.license_url, source: r.source,
      attributionRequired: !['cc0', 'pdm'].includes(r.license),
    }));
  },
};

if (args.pick) {
  const from = resolve(args.from || 'assets/photos/_candidates');
  const dest = resolve(args.dest || 'assets/photos');
  mkdirSync(dest, { recursive: true });
  const all = JSON.parse(readFileSync(join(from, 'candidates.json'), 'utf8')).candidates;
  const ids = String(args.pick).split(',').map((s) => s.trim());
  const credits = join(dest, 'CREDITS.md');
  if (!existsSync(credits)) writeFileSync(credits, '# Photo credits\n\n| File | Author | Source | Licence |\n|---|---|---|---|\n');
  for (const id of ids) {
    const c = all.find((x) => x.id === id);
    if (!c) { console.error(`not found in candidates: ${id}`); continue; }
    const file = join(dest, `${id}.jpg`);
    try {
      await download(c.full, file, c.provider === 'unsplash' ? { authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` } : {});
      if (c.downloadPing) await fetch(c.downloadPing, { headers: { ...UA, authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}` } }).catch(() => {});
      appendFileSync(credits, `| ${id}.jpg | [${c.author}](${c.authorUrl}) | [${c.provider}](${c.page}) | ${c.licenceUrl ? `[${c.licence}](${c.licenceUrl})` : c.licence}${c.attributionRequired ? ' (attribution required on the page)' : ''} |\n`);
      const got = imageSize(readFileSync(file));
      const small = got && Math.max(got.w, got.h) < 2000;
      console.log(`✓ ${file} (${got ? `${got.w}×${got.h}` : '?'} downloaded, source says ${c.w}×${c.h}; ${c.licence})${small ? `\n  ! only ${Math.max(got.w, got.h)}px on the long edge: fine for thumbnails, too small for a hero. Open ${c.page} for a larger file.` : ''}`);
    } catch (e) {
      console.error(`✗ ${id}: ${e.message}`);
    }
  }
  console.log(`credits → ${credits}\nNext: export AVIF/WebP at 640/1280/1920/2560 widths, set width/height, object-position, lazy below the fold (imagery.md).`);
  process.exit(0);
}

const q = args._.join(' ');
if (!q) {
  console.error('usage: node scripts/find-photos.mjs "<query>" [--count 12] [--orientation landscape] [--providers unsplash,pexels,pixabay,openverse]\n       node scripts/find-photos.mjs --pick id1,id2 [--from dir] [--dest dir]');
  process.exit(1);
}
const count = +(args.count || 12);
const out = resolve(args.out || 'assets/photos/_candidates');
mkdirSync(join(out, 'previews'), { recursive: true });
const wanted = String(args.providers || 'unsplash,pexels,pixabay,openverse').split(',');
const opts = { count, orientation: args.orientation, color: args.color };
let candidates = [];
const notes = [];
for (const name of wanted) {
  try {
    const r = await providers[name]?.(q, opts);
    if (r === null) notes.push(`${name}: skipped (set ${name === 'unsplash' ? 'UNSPLASH_ACCESS_KEY' : name === 'pexels' ? 'PEXELS_API_KEY' : 'PIXABAY_API_KEY'})`);
    else if (r) { candidates.push(...r); notes.push(`${name}: ${r.length}`); }
  } catch (e) {
    notes.push(`${name}: error ${e.message}`);
  }
}
const keyed = wanted.filter((n) => n !== 'openverse').some((n) => !notes.find((x) => x.startsWith(n) && x.includes('skipped')));
if (!keyed) notes.push('No Unsplash/Pexels/Pixabay key found: results come from Openverse only (CC licences, quality varies). Ask the user for at least one key for better photography.');
// Prefer large originals; drop tiny ones.
candidates = candidates.filter((c) => Math.max(c.w || 0, c.h || 0) >= 1600 || !c.w).slice(0, count * 2);
for (const c of candidates) {
  try {
    await download(c.preview, join(out, 'previews', `${c.id}.jpg`));
    c.previewFile = `previews/${c.id}.jpg`;
  } catch {}
}
writeFileSync(join(out, 'candidates.json'), JSON.stringify({ query: q, notes, candidates }, null, 2));
writeFileSync(join(out, 'contact.html'), `<!doctype html><meta charset=utf-8><title>${q}</title><style>body{font:13px system-ui;background:#151515;color:#ccc;margin:20px}main{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}img{width:100%;aspect-ratio:3/2;object-fit:cover;display:block}p{margin:4px 0 0}</style><h1 style="font-weight:500">${q}</h1><p>${notes.join(' · ')}</p><main>${candidates.filter((c) => c.previewFile).map((c) => `<figure style="margin:0"><img src="${c.previewFile}"><p><b>${c.id}</b> ${c.w}×${c.h}</p><p>${c.author} · ${c.licence}</p></figure>`).join('')}</main>`);
console.log(notes.join('\n'));
console.log(`${candidates.length} candidates → ${out}/contact.html\nLook at them, curate to one art direction, then: node scripts/find-photos.mjs --pick <ids> --from "${out}"`);
