// Post-build QA: validates dist/ (run `npm run build` first, then `npm run qa`).
// Checks: unique titles/descriptions, one H1, canonical, robots meta, JSON-LD parses, internal links + images + anchors resolve,
// sitemap URLs exist, orphan pages, alt text, image dimensions, redirects target real pages.
import fs from 'fs';
import path from 'path';

const DIST = 'dist';
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const htmlFiles = walk(DIST).filter(f => f.endsWith('.html'));
const urlOf = f => { const r = path.relative(DIST, f).replace(/\\/g, '/'); return r === 'index.html' ? '/' : r === '404.html' ? '/404.html' : '/' + r.replace(/index\.html$/, ''); };
const exists = u => { const clean = u.split('#')[0].split('?')[0]; if (!clean) return true; const p = path.join(DIST, clean); return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html'))); };
const errors = [], warns = [];
const err = (f, m) => errors.push(`${urlOf(f)}  ${m}`);
const titles = new Map(), descs = new Map(), inbound = new Map();
const site = (fs.existsSync(path.join(DIST, 'sitemap.xml')) ? fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8').match(/<loc>(https?:\/\/[^/]+)/)?.[1] : '') || '';

for (const f of htmlFiles) {
  const h = fs.readFileSync(f, 'utf8');
  const u = urlOf(f);
  const title = h.match(/<title>([^<]*)<\/title>/)?.[1]; const desc = h.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const robots = h.match(/<meta name="robots" content="([^"]*)"/)?.[1] || '';
  const indexable = !/noindex/.test(robots);
  if (!title) err(f, 'missing <title>'); else { if (title.length > 65) warns.push(`${u} title ${title.length} chars`); (titles.get(title) || titles.set(title, []).get(title)).push(u); }
  if (!desc) err(f, 'missing meta description'); else { if (desc.length > 165) warns.push(`${u} description ${desc.length} chars`); (descs.get(desc) || descs.set(desc, []).get(desc)).push(u); }
  const h1 = (h.match(/<h1[\s>]/g) || []).length; if (h1 !== 1) err(f, `expected 1 <h1>, found ${h1}`);
  if (indexable && site) { const c = h.match(/<link rel="canonical" href="([^"]*)"/)?.[1]; if (c !== site + u) err(f, `canonical ${c} != ${site + u}`); }
  if (!indexable && u !== '/404.html' && u !== '/privacy/') err(f, 'unexpected noindex');
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { err(f, 'invalid JSON-LD'); } }
  if (!/<script type="application\/ld\+json">/.test(h) && u !== '/404.html' && u !== '/privacy/') err(f, 'no structured data');
  const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  for (const m of h.matchAll(/<a\s[^>]*href="([^"]*)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|javascript:)/.test(href)) continue;
    if (href.startsWith('#')) { if (href.length > 1 && !ids.has(href.slice(1))) err(f, `broken anchor ${href}`); continue; }
    if (!href.startsWith('/')) { err(f, `relative link ${href}`); continue; }
    if (!exists(href)) err(f, `broken link ${href}`);
    else { const t = href.split('#')[0].split('?')[0]; inbound.set(t, (inbound.get(t) || 0) + 1); const frag = href.split('#')[1]; if (frag) { const tp = fs.readFileSync(path.join(DIST, t, t.endsWith('/') ? 'index.html' : ''), 'utf8'); if (!new RegExp(`\\sid="${frag}"`).test(tp)) err(f, `missing anchor ${href}`); } }
  }
  for (const m of h.matchAll(/<(?:img|source|link|script|video)\s[^>]*?(?:src|href|data-src)="(\/[^"]+)"/g)) if (!/^\/\//.test(m[1]) && !exists(m[1])) err(f, `missing asset ${m[1]}`);
  for (const m of h.matchAll(/(?:srcset|data-srcset|imagesrcset)="([^"]+)"/g)) for (const part of m[1].split(',')) { const p = part.trim().split(/\s+/)[0]; if (p.startsWith('/') && !exists(p)) err(f, `missing srcset asset ${p}`); }
  for (const m of h.matchAll(/<img\s[^>]*>/g)) { if (!/\salt="/.test(m[0])) err(f, 'img without alt'); if (!/\swidth="/.test(m[0]) || !/\sheight="/.test(m[0])) warns.push(`${u} img without width/height`); }
}
for (const [t, l] of titles) if (l.length > 1) errors.push(`duplicate title "${t}": ${l.join(', ')}`);
for (const [t, l] of descs) if (l.length > 1) errors.push(`duplicate description: ${l.join(', ')}`);
// sitemap
if (site) {
  const sm = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(site, ''));
  for (const l of locs) if (!exists(l)) errors.push(`sitemap URL missing: ${l}`);
  for (const f of htmlFiles) { const u = urlOf(f); if (!locs.includes(u) && !['/404.html', '/privacy/'].includes(u)) errors.push(`page not in sitemap: ${u}`); if (!['/', '/404.html'].includes(u) && !inbound.get(u) && u !== '/privacy/') errors.push(`orphan page (no inbound links): ${u}`); }
  console.log(`sitemap: ${locs.length} URLs`);
}
// redirects
const red = fs.existsSync(path.join(DIST, '_redirects')) ? fs.readFileSync(path.join(DIST, '_redirects'), 'utf8').trim().split('\n').map(l => l.split(' ')) : [];
for (const [from, to] of red) if (!exists(to)) errors.push(`redirect ${from} -> ${to} target missing`);
console.log(`pages checked: ${htmlFiles.length} · redirects: ${red.length}`);
if (warns.length) console.log('WARNINGS:\n  ' + warns.join('\n  '));
if (errors.length) { console.log('ERRORS:\n  ' + errors.join('\n  ')); process.exit(1); }
console.log('QA: all checks passed');
