// After `vite build`: preload the three above-the-fold web fonts on every page (their file names carry content hashes, so this
// can only be done once the bundle exists). Cuts font-swap layout shift (CLS) and speeds up first meaningful text.
import fs from 'fs';
import path from 'path';

const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const fonts = fs.readdirSync('dist/assets').filter(f => /^(jost-latin-wght-normal|cormorant-garamond-latin-500-normal|cormorant-garamond-latin-500-italic)-.*\.woff2$/.test(f));
if (fonts.length !== 3) { console.warn('postbuild: expected 3 fonts, found', fonts.length, '— skipping preload'); process.exit(0); }
const tags = fonts.map(f => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}">`).join('');
let n = 0;
for (const f of walk('dist').filter(x => x.endsWith('.html'))) {
  const h = fs.readFileSync(f, 'utf8');
  if (h.includes('rel="preload" as="font"')) continue;
  fs.writeFileSync(f, h.replace('</head>', tags + '</head>')); n++;
}
console.log(`postbuild: font preload added to ${n} pages`);
