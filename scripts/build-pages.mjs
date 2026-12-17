// Ripley Safaris — static page generator.
// Produces every HTML page (clean URLs: /folder/index.html), sitemap.xml, robots.txt, llms.txt and redirect files.
//   npm run pages        (also runs automatically before `npm run dev` and `npm run build`)
// The site must be served from the ROOT of a domain (all internal links and assets are root-absolute).
import fs from 'fs';
import path from 'path';
import { icons } from 'lucide';
import * as S from '../data/site.mjs';
import { speciesMeta } from '../data/species-meta.mjs';
import { pages as P, faqs, EXT } from '../data/content.mjs';

const manifest = JSON.parse(fs.readFileSync('data/media-manifest.json', 'utf8'));
const speciesRaw = JSON.parse(fs.readFileSync('data/species.raw.json', 'utf8'));
const galleryRaw = JSON.parse(fs.readFileSync('data/gallery.raw.json', 'utf8'));

// ---------- configuration (environment variable or .env.production / .env) ----------
function env(name) {
  if (process.env[name]) return process.env[name];
  for (const f of ['.env.production', '.env']) {
    if (!fs.existsSync(f)) continue;
    const m = fs.readFileSync(f, 'utf8').match(new RegExp('^' + name + '=(.*)$', 'm'));
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return '';
}
const SITE = env('SITE_URL').replace(/\/$/, '');
const GOOGLE_VERIFY = env('GOOGLE_SITE_VERIFICATION');
const BING_VERIFY = env('BING_SITE_VERIFICATION');
const R = '/'; // every asset / page link is root-absolute
const abs = p => (SITE ? SITE + p : '');
const today = new Date().toISOString().slice(0, 10);

const slug = s => s.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const decode = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = s => decode(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const strip = s => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…');
const fixNames = t => t.replace(/\bblesbuck\b/g, 'blesbok').replace(/\bBlesbuck\b/g, 'Blesbok').replace(/\bspringbuck\b/g, 'springbok').replace(/\bSpringbuck\b/g, 'Springbok');
const wa = (msg = 'Hello Ripley Safaris, I would like to enquire about a hunting safari.') => `${S.business.whatsapp}?text=${encodeURIComponent(msg)}`;

// ---------- icons (Lucide, inlined at build time: no icon font, no runtime JS) ----------
const pascal = n => n.split('-').map(p => p[0].toUpperCase() + p.slice(1)).join('');
function icon(name, cls = '') {
  const node = icons[pascal(name)];
  if (!node) throw new Error('Unknown Lucide icon: ' + name);
  const inner = node.map(([tag, a]) => `<${tag} ${Object.entries(a).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return `<svg class="icon ${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;
}

// ---------- photographs ----------
function img(id) {
  const m = manifest.images[id];
  if (!m) throw new Error('Image not in manifest: ' + id);
  return m;
}
/** Responsive <picture> with AVIF/WebP/JPEG, srcset, explicit dimensions. */
function picture(id, { sizes, alt, eager = false, priority = false, maxW }) {
  const m = img(id);
  const ws = maxW ? m.widths.filter(w => w <= maxW) : m.widths;
  const set = ext => ws.map(w => `${R}media/img/${id}-${w}.${ext} ${w}w`).join(', ');
  const fall = `${R}media/img/${id}-${m.jpg}.jpg`;
  return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${fall}" alt="${attr(alt)}" width="${m.w}" height="${m.h}" sizes="${sizes}"${eager ? ' loading="eager" decoding="async"' : ' loading="lazy" decoding="async" fetchpriority="low"'}${priority ? ' fetchpriority="high"' : ''}></picture>`;
}
/** Same, but only starts downloading after the page has loaded (src/js/defer.js). <noscript> keeps it working without JS. */
function deferredPicture(id, o) {
  const html = picture(id, o);
  const d = html.replace(/ srcset=/g, ' data-srcset=').replace(/ src=/g, ' data-src=').replace(' loading="lazy"', '').replace(' fetchpriority="low"', '');
  return d + '<noscript>' + html + '</noscript>';
}
function ph(id, o) {
  const m = img(id);
  const style = `--ph-bg:${m.bg}${o.pos ? `;--pos:${o.pos}` : ''}`;
  return `<div class="ph${o.ratio ? ' ph--' + o.ratio : ''}${o.cls ? ' ' + o.cls : ''}" style="${style}"${o.reveal === false ? '' : ' data-reveal="image"'}>${picture(id, o)}</div>`;
}
function preloadHero(id, sizes = '100vw') { const m = img(id); return `<link rel="preload" as="image" type="image/avif" fetchpriority="high" imagesrcset="${m.widths.map(w => `${R}media/img/${id}-${w}.avif ${w}w`).join(', ')}" imagesizes="${sizes}">`; }

// ---------- navigation ----------
const NAV = [
  ['home', 'Home', '/'], ['southafrica', 'South Africa', P.southAfrica.path], ['namibia', 'Namibia', P.namibia.path],
  ['species', 'Species', '/species/'], ['packages', 'Packages', P.packages.path], ['gallery', 'Gallery', '/gallery/'],
  ['about', 'About', P.about.path], ['contact', 'Contact', P.contact.path],
];
const navLinks = active => NAV.map(([k, label, href]) => `<a href="${href}"${k === active ? ' aria-current="page"' : ''}>${label}</a>`).join('');
const CONTACT = P.contact.path + '#enquiry';

function header(active) {
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header" data-header>
  <div class="container site-header__inner">
    <a class="brand" href="/" aria-label="RIPLEY Safaris home">
      <span class="brand__mark" style="-webkit-mask-image:url(${R}logo-mark.png);mask-image:url(${R}logo-mark.png)" aria-hidden="true"></span>
      <span class="brand__word"><span class="brand__name">RIPLEY</span> <span class="brand__sub">Safaris</span></span>
    </a>
    <nav class="nav" aria-label="Primary">${navLinks(active)}</nav>
    <div class="header-actions">
      <button type="button" class="icon-btn theme-toggle" data-theme-toggle aria-label="Switch colour theme" aria-pressed="false">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button>
      <a class="btn btn--small btn--ghost" href="${CONTACT}" data-track="enquire">Book a Hunt</a>
      <button type="button" class="icon-btn menu-btn" data-menu-toggle aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">${icon('menu', 'i-menu')}${icon('x', 'i-close')}</button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" data-menu>
  <nav aria-label="Mobile">${navLinks(active)}</nav>
  <div class="mobile-menu__foot">
    <a class="btn" href="${CONTACT}" data-track="enquire">Book a Hunt ${icon('arrow-right')}</a>
    <a href="${S.business.phoneHref}" data-track="phone">${S.business.phone}</a>
    <a href="mailto:${S.business.email}" data-track="email">${S.business.email}</a>
  </div>
</div>`;
}

function footer() {
  const b = S.business;
  const brand = `<a class="brand" href="/" aria-label="RIPLEY Safaris home"><span class="brand__mark" style="-webkit-mask-image:url(${R}logo-mark.png);mask-image:url(${R}logo-mark.png)" aria-hidden="true"></span><span class="brand__word"><span class="brand__name">RIPLEY</span> <span class="brand__sub">Safaris</span></span></a>`;
  const li = (h, t) => `<li><a href="${h}">${t}</a></li>`;
  return `<footer class="site-footer on-photo">
  <div class="container">
    <div class="footer__top">
      <div class="footer__lead"><p class="kicker" style="color:var(--photo-bronze)">Plan your safari</p><h2 style="margin-top:1.2rem">Leave your <em>footprint</em> in Africa</h2>
        <a class="btn" href="${CONTACT}" data-track="enquire">Request a quote ${icon('arrow-right')}</a></div>
      <p style="max-width:42ch;color:rgba(244,237,220,.78)">Professional hunting safaris in South Africa, with cross-border hunting arrangements into Namibia on request.</p>
    </div>
    <div class="footer__grid">
      <div class="footer__brand">${brand}
        <p>Ripley Safaris — a privately run reserve near Rustenburg, South Africa, once owned by President Paul Kruger.</p>
      </div>
      <div class="footer__col"><h3>Explore</h3><ul>${li('/', 'Home')}${li(P.southAfrica.path, 'Hunting in South Africa')}${li(P.namibia.path, 'Hunting in Namibia')}${li('/species/', 'Species')}${li(P.packages.path, 'Packages')}${li('/gallery/', 'Gallery')}${li(P.about.path, 'About')}${li(P.contact.path, 'Contact')}</ul></div>
      <div class="footer__col"><h3>Plan your hunt</h3><ul>${li(P.cost.path, 'Hunting safari cost')}${li(P.faq.path, 'FAQ')}${li(P.travel.path, 'Travel planning')}${li(P.lodge.path, 'Lodge near Rustenburg')}${li(P.plainsGame.path, 'Plains game hunting')}${li(P.ethics.path, 'Ethics &amp; conservation')}</ul></div>
      <div class="footer__col"><h3>Contact</h3><ul>
        <li>${icon('phone')}<a href="${b.phoneHref}" data-track="phone">${b.phone}</a></li>
        <li>${icon('mail')}<a href="mailto:${b.email}" data-track="email">${b.email}</a></li>
        <li>${icon('message-circle')}<a href="${wa()}" rel="noopener" data-track="whatsapp">WhatsApp</a></li>
        <li>${icon('camera')}<a href="${b.instagram}" rel="noopener" target="_blank">Instagram</a></li>
        <li>${icon('map-pin')}<a href="${b.mapsHref}" rel="noopener" target="_blank">${b.address.line}, ${b.address.locality}, ${b.address.region} ${b.address.postal}, ${b.address.country}</a></li></ul></div>
    </div>
    <div class="footer__bottom"><span>© ${new Date().getFullYear()} Ripley Safaris · Rustenburg, North West, South Africa · <a href="/privacy/">Privacy</a></span><a href="#top">Back to top ↑</a></div>
  </div>
</footer>`;
}

const stickyCta = `<div class="sticky-cta" aria-label="Quick contact"><a href="${wa()}" rel="noopener" data-track="whatsapp">${icon('message-circle')}<span>WhatsApp</span></a><a href="${S.business.phoneHref}" data-track="phone">${icon('phone')}<span>Call</span></a><a class="sticky-cta__main" href="${CONTACT}" data-track="enquire">${icon('mail')}<span>Get a quote</span></a></div>`;
const scopeMarkup = `<div class="scope" id="scope" aria-hidden="true"><span class="scope__ring"><i class="scope__outer"></i><i class="scope__lens"></i><i class="scope__h"></i><i class="scope__v"></i></span><span class="scope__dot"></span><span class="scope__label">View</span></div>`;
const themeBoot = `(function(){var d=document.documentElement;d.classList.add('js');if(/[?&]nomotion/.test(location.search))d.classList.add('no-motion');try{var t=localStorage.getItem('rs-theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.setAttribute('data-theme',t)}catch(e){d.setAttribute('data-theme','dark')}})();`;

// ---------- structured data (one @graph per page, consistent entity ids) ----------
const ID = { biz: () => abs('/') + '#business', site: () => abs('/') + '#website' };
function businessNode() {
  const b = S.business;
  return {
    '@type': 'LocalBusiness', '@id': ID.biz(), name: b.name,
    description: 'Professionally guided plains game hunting safaris in South Africa, with cross-border hunting arrangements into Namibia on request.',
    telephone: b.phone, email: b.email,
    ...(SITE ? { url: SITE + '/', image: `${SITE}/og-image.jpg`, logo: `${SITE}/logo-full-transparent.png` } : {}),
    address: { '@type': 'PostalAddress', streetAddress: b.address.line, addressLocality: b.address.locality, addressRegion: b.address.region, postalCode: b.address.postal, addressCountry: b.address.countryCode },
    areaServed: [{ '@type': 'Country', name: 'South Africa' }, { '@type': 'Country', name: 'Namibia' }],
    availableLanguage: 'English',
    sameAs: [b.instagram],
  };
}
function graph({ path: p, name, description, type = 'WebPage', crumbs = [], extra = [] }) {
  const url = abs(p);
  const nodes = [businessNode()];
  if (SITE) nodes.push({ '@type': 'WebSite', '@id': ID.site(), url: SITE + '/', name: 'Ripley Safaris', inLanguage: 'en', publisher: { '@id': ID.biz() } });
  nodes.push({ '@type': type, ...(SITE ? { '@id': url + '#webpage', url } : {}), name, description, inLanguage: 'en', ...(SITE ? { isPartOf: { '@id': ID.site() } } : {}), about: { '@id': ID.biz() }, ...(crumbs.length ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}) });
  if (crumbs.length) nodes.push({ '@type': 'BreadcrumbList', ...(SITE ? { '@id': url + '#breadcrumb' } : {}), itemListElement: crumbs.map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: strip(n), ...(SITE ? { item: abs(h) } : {}) })) });
  nodes.push(...extra);
  return { '@context': 'https://schema.org', '@graph': nodes };
}
const serviceNode = (name, description, p, offers) => ({ '@type': 'Service', name, description, serviceType: 'Guided hunting safari', provider: { '@id': ID.biz() }, areaServed: [{ '@type': 'Country', name: 'South Africa' }], ...(SITE ? { url: abs(p) } : {}), ...(offers ? { offers } : {}) });

// ---------- page shell ----------
const registry = []; // { path, file, title, description, indexable, label }

function page({ path: p, title, description, active = '', body, preload = '', jsonld = null, ogImage = 'og-image.jpg', noindex = false, ogAlt = '', label = '' }) {
  const file = p === '/404.html' ? '404.html' : p === '/' ? 'index.html' : p.slice(1) + 'index.html';
  registry.push({ path: p, file, title, description, indexable: !noindex, label: label || title });
  const url = abs(p);
  const og = SITE ? `${SITE}/${ogImage}` : `${R}${ogImage}`;
  const ld = jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : '';
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${attr(title)}</title>
  <meta name="description" content="${attr(description)}">
  <meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'}">
  <meta name="theme-color" content="#0b0f0c" media="(prefers-color-scheme: dark)">
  <meta name="theme-color" content="#f6f1e5" media="(prefers-color-scheme: light)">
  ${GOOGLE_VERIFY ? `<meta name="google-site-verification" content="${attr(GOOGLE_VERIFY)}">` : ''}${BING_VERIFY ? `<meta name="msvalidate.01" content="${attr(BING_VERIFY)}">` : ''}
  <script>${themeBoot}</script>
  ${url && !noindex ? `<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">` : ''}
  <meta property="og:type" content="website"><meta property="og:site_name" content="Ripley Safaris"><meta property="og:locale" content="en_ZA">
  <meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(description)}">
  ${url ? `<meta property="og:url" content="${url}">` : ''}<meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${attr(ogAlt || 'Ripley Safaris — hunting safaris near Rustenburg, South Africa')}">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${attr(title)}"><meta name="twitter:description" content="${attr(description)}"><meta name="twitter:image" content="${og}">
  <link rel="icon" href="${R}favicon.png" type="image/png"><link rel="apple-touch-icon" href="${R}apple-touch-icon.png">
  ${preload}
  <script type="module" src="${R}src/js/main.js"></script>
  ${ld}
</head>
<body id="top" data-page="${active}">
${header(active)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
${stickyCta}
${scopeMarkup}
</body>
</html>
`;
}

// ---------- shared fragments ----------
const sectionHead = (kicker, h2, lede = '', extra = '') => `<div class="section-head${extra}" data-reveal="stagger"><div style="display:grid;gap:1.2rem"><span class="kicker">${kicker}</span><h2>${h2}</h2></div>${lede ? `<p class="lede">${lede}</p>` : ''}</div>`;

function ctaBand({ title, text, imgId = 'image00259', pos = '50% 60%', params = '' }) {
  return `<section class="cta-band on-photo" aria-labelledby="cta-h">
  <div class="ph ph--fill" style="--ph-bg:${img(imgId).bg};--pos:${pos}">${deferredPicture(imgId, { sizes: '(max-width:40rem) 480px, 100vw', alt: '', maxW: 1920 })}</div>
  <div class="container cta-band__inner" data-reveal="stagger">
    <h2 id="cta-h">${title}</h2><p>${text}</p>
    <div class="cta-band__btns"><a class="btn" href="${P.contact.path}${params}#enquiry" data-track="enquire">Get a quote ${icon('arrow-right')}</a><a class="btn btn--ghost" href="${wa()}" rel="noopener" data-track="whatsapp">${icon('message-circle')} WhatsApp us</a><a class="btn btn--ghost" href="/gallery/">View gallery</a></div>
  </div></section>`;
}

function chips(name, list) {
  return `<div class="chips">${list.map(o => `<label class="chip"><input type="checkbox" name="${name}" value="${attr(o)}"><span>${o}</span></label>`).join('')}</div>`;
}

function faqBlock(items, heading = 'Frequently asked <em>questions</em>', kicker = 'FAQ') {
  const html = items.map(([q, a, d]) => `<details class="faq__item"><summary><span>${q}</span>${icon('plus')}</summary><div class="faq__a"><p class="faq__direct">${a}</p>${d}</div></details>`).join('');
  return `<section class="section section--alt" aria-labelledby="faq-h"><div class="container">
  ${sectionHead(kicker, `<span id="faq-h">${heading}</span>`)}
  <div class="faq">${html}</div></div></section>`;
}
const pickFaqs = ids => (ids === 'all' ? faqs : ids.map(i => faqs[i]));
const faqSchema = items => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a, d]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a + ' ' + d) } })) });

function enquiryForm() {
  const b = S.business;
  const speciesNames = speciesMeta.map(s => s.name);
  return `<form class="enquiry" id="enquiry" action="mailto:${b.email}" method="post" enctype="text/plain" novalidate>
  <div class="row">
    <div class="field"><label for="f-first">First name <span class="req" aria-hidden="true">*</span></label><input class="input" id="f-first" name="first_name" autocomplete="given-name" required aria-describedby="e-first"><span class="field-error" id="e-first" role="alert"></span></div>
    <div class="field"><label for="f-last">Last name</label><input class="input" id="f-last" name="last_name" autocomplete="family-name"></div>
  </div>
  <div class="row">
    <div class="field"><label for="f-email">Email <span class="req" aria-hidden="true">*</span></label><input class="input" id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="e-email"><span class="field-error" id="e-email" role="alert"></span></div>
    <div class="field"><label for="f-tel">Telephone / WhatsApp</label><input class="input" id="f-tel" name="mobile" type="tel" autocomplete="tel" inputmode="tel" aria-describedby="e-tel"><span class="field-error" id="e-tel" role="alert"></span></div>
  </div>
  <div class="field"><label for="f-country">Country of origin</label><input class="input" id="f-country" name="country" autocomplete="country-name"></div>
  <fieldset class="fieldset"><legend>What are you interested in?</legend>${chips('interested_in', S.formOptions.interest)}</fieldset>
  <fieldset class="fieldset"><legend>Which package interests you?</legend>${chips('package', S.formOptions.package)}</fieldset>
  <fieldset class="fieldset"><legend>What type of hunting are you interested in?</legend>${chips('hunting_type', S.formOptions.hunt)}</fieldset>
  <fieldset class="fieldset"><legend>Target species (optional)</legend>${chips('target_species', speciesNames)}</fieldset>
  <div class="row">
    <div class="field"><label for="f-dates">Approximate travel dates</label><input class="input" id="f-dates" name="dates" placeholder="e.g. June 2027, 8 days"></div>
    <div class="field"><label for="f-guests">Number of guests</label><input class="input" id="f-guests" name="guests" type="number" value="1" min="1" inputmode="numeric"></div>
  </div>
  <div class="field"><label for="f-overview">Hunting preferences and additional requirements</label><textarea class="input" id="f-overview" name="overview" rows="4" placeholder="Caliber preferences, trophy goals, non-hunting guests, dietary needs, anything else we should know…"></textarea></div>
  <fieldset class="fieldset"><legend>How did you hear about us?</legend>${chips('heard_from', S.formOptions.source)}</fieldset>
  <input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px" data-honeypot>
  <label class="consent"><input type="checkbox" name="privacy_ok" required aria-describedby="e-consent"><span>I agree that Ripley Safaris may use these details to reply to my enquiry. See the <a href="/privacy/">privacy information</a>. <span class="req" aria-hidden="true">*</span></span></label><span class="field-error" id="e-consent" role="alert"></span>
  <div class="enquiry__actions"><button class="btn" type="submit">Send enquiry ${icon('arrow-right')}</button><a class="link-arrow" href="${wa()}" rel="noopener" data-track="whatsapp">Or message us on WhatsApp ${icon('arrow-right')}</a></div>
  <p class="form-status" role="status" aria-live="polite" data-form-status></p>
</form>`;
}

function contactSection() {
  const b = S.business;
  return `<section class="section" id="contact" aria-labelledby="contact-h"><div class="container contact">
  <div class="contact__form-wrap" data-reveal="stagger">
    <span class="kicker">Enquiries</span><h2 id="contact-h">Let's plan your <em>safari</em></h2>
    <p class="lede">Tell us a little about the hunt you have in mind and our team will be in touch with a tailored quote.</p>
    ${enquiryForm()}
  </div>
  <aside class="contact__card on-photo" data-reveal="fade" aria-label="Contact details">
    <h3>Leave your footprint <em>in Africa</em></h3>
    <p style="color:rgba(241,234,217,.82)">Professional hunting safaris in South Africa, with cross-border Namibia arrangements on request.</p>
    <ul class="contact__list">
      <li>${icon('phone')}<div><small>Call</small><a href="${b.phoneHref}" data-track="phone">${b.phone}</a></div></li>
      <li>${icon('mail')}<div><small>Email</small><a href="mailto:${b.email}" data-track="email">${b.email}</a></div></li>
      <li>${icon('map-pin')}<div><small>Find us</small><a href="${b.mapsHref}" target="_blank" rel="noopener">${b.address.line},<br>${b.address.locality}, ${b.address.region} ${b.address.postal},<br>${b.address.country}</a></div></li>
    </ul>
    <a class="btn" href="${wa()}" rel="noopener" data-track="whatsapp">${icon('message-circle')} Book now on WhatsApp</a>
    <ul class="contact__points"><li>${icon('badge-check')}Ethical selection</li><li>${icon('compass')}Dedicated professional hunter</li></ul>
  </aside></div></section>`;
}

const crumbsHtml = items => `<ol class="crumbs" aria-label="Breadcrumb">${items.map(([n, h], i) => (i === items.length - 1 ? `<li aria-current="page">${n}</li>` : `<li><a href="${h}">${n}</a></li>`)).join('')}</ol>`;

/** Page hero (photo) used by all content pages */
function pageHero({ kicker, h1, lede, hero, crumbs }) {
  return `<section class="page-hero" aria-labelledby="h1"><div class="hero__media" style="--pos:${hero.pos}">${picture(hero.id, { sizes: '100vw', alt: hero.alt, eager: true, priority: true })}</div>
  <div class="container page-hero__inner">${crumbs ? crumbsHtml(crumbs) : ''}<p class="kicker" data-hero="fade">${kicker}</p><h1 id="h1" data-hero="fade">${h1}</h1>
  <p data-hero="fade">${lede}</p></div></section>`;
}

// ======================================================================================
// SPECIES DATA
// ======================================================================================
const level = d => d.split('–')[0].trim();
const species = speciesMeta.map(m => {
  const raw = speciesRaw.find(r => r.slug === m.old);
  if (!raw) throw new Error('species missing in raw data: ' + m.old);
  const photo = S.speciesPhotos[m.old] || { id: 'sp-' + slug(path.basename(raw.img)), alt: `${m.name} (${m.sci.replace(/ \(.*\)/, '')})`, pos: '50% 50%' };
  const mm = img(photo.id);
  const kind = m.region === 'namibia' ? 'Cross-border · Namibia' : /dangerous/i.test(raw.badge) ? 'Dangerous game' : 'Plains game';
  return { ...m, raw, photo, native: mm.w < 1280, level: level(raw.difficulty), note: (raw.difficulty.split('–')[1] || '').trim(), kind, path: `/species/${m.slug}/`, country: m.region === 'namibia' ? 'Namibia' : 'South Africa' };
}).sort((a, b) => a.name.localeCompare(b.name));
const bySlugOld = Object.fromEntries(species.map(s => [s.old, s]));
const pkgById = { beginners: S.packages[0], deluxe: S.packages[1], premium: S.packages[2] };
const pkgAnchor = p => slug(p.name);

// ======================================================================================
// HOME
// ======================================================================================
function home() {
  const preload = `<link rel="preload" as="image" type="image/avif" fetchpriority="high" imagesrcset="${R}media/hero/poster-720.avif 720w, ${R}media/hero/poster-1080.avif 1080w" imagesizes="100vw">`;
  const ordered = [...species.filter(s => !s.native), ...species.filter(s => s.native)];
  const cards = ordered.map(s => `
    <a class="sp-card" href="${s.path}" data-cursor="view" data-reveal="card" aria-label="${attr(s.name)} hunting — ${attr(s.level)}">
      ${ph(s.photo.id, { sizes: '(min-width:64rem) 20rem, (min-width:40rem) 33vw, 50vw', alt: s.photo.alt, ratio: '3x2', pos: s.photo.pos, reveal: false, maxW: 1280 })}
      <div class="sp-card__body"><div><h3>${s.name}</h3><span class="sp-card__level">${s.level}</span></div></div>
    </a>`).join('');
  const pkgs = S.packages.map(p => pkgCard(p)).join('');
  const lodgeCards = S.lodge.map(l => `<article class="lodge-card" data-reveal="card">${ph(l.img, { sizes: '(min-width:52rem) 30vw, 100vw', alt: l.alt, ratio: l.ratio, pos: l.pos })}<h3>${l.title}</h3><p>${l.text}</p></article>`).join('');
  const mosaicIds = [
    ['image00236', 'A family beside their impala trophy under a deep blue sky', '45% 60%'], ['image00247', 'Burchell\'s zebra standing in long grass', '40% 50%'],
    ['image00259', 'Giraffes above the bushveld canopy', '80% 50%'], ['image00005', 'Hunter with rifle and zebra trophy in the bushveld', '50% 50%'], ['image00244', 'Waterbuck bull in green grassland', '65% 50%'],
  ];
  const mosaic = mosaicIds.map(([id, alt, pos]) => `<a href="/gallery/" data-cursor="view" aria-label="Open gallery: ${attr(alt)}">${ph(id, { sizes: '(min-width:52rem) 40vw, 50vw', alt, pos, maxW: 1280 })}</a>`).join('');
  const film = manifest.videos['gallery/full/dji_fly_20240617_165402_0954_1718735153005_video.mov'];
  const plan = [
    [P.southAfrica.path, 'map-pin', 'Hunting in South Africa', 'Plains game safaris on our reserve near Rustenburg.'],
    [P.namibia.path, 'globe', 'Hunting in Namibia', 'Cross-border hunts arranged on request.'],
    [P.packages.path, 'calendar-days', 'Packages &amp; daily rates', '6, 8 and 10 day safaris from US$5,000.'],
    [P.cost.path, 'circle-check', 'Safari cost guide', 'What is included and what to budget.'],
    [P.faq.path, 'message-circle', 'Hunting safari FAQ', '20 questions, answered directly.'],
    [P.travel.path, 'compass', 'Travel planning', 'Flights, firearms, trophies and packing.'],
  ].map(([h, i, t, d]) => `<a class="plan-card" href="${h}" data-reveal="card">${icon(i)}<h3>${t}</h3><p>${d}</p></a>`).join('');

  const body = `
<section class="hero on-photo" aria-label="Welcome">
  <div class="hero__film is-paused" data-film data-after-load>
    <picture><source type="image/avif" srcset="${R}media/hero/poster-720.avif 720w, ${R}media/hero/poster-1080.avif 1080w" sizes="100vw"><source type="image/webp" srcset="${R}media/hero/poster-720.webp 720w, ${R}media/hero/poster-1080.webp 1080w" sizes="100vw"><img class="hero__poster" src="${R}media/hero/poster-1080.jpg" width="1080" height="1920" alt="" fetchpriority="high" decoding="async"></picture>
    <video muted loop playsinline preload="none" data-src="${R}media/hero/hero-720.mp4" data-src-lg="${R}media/hero/hero-1080.mp4" aria-label="Footage from the reserve: a nyala in the bush, a young giraffe and a spaniel on a hunting vehicle"></video>
    <button type="button" class="film__toggle" data-film-toggle aria-label="Play or pause the hero video">${icon('pause', 'i-pause')}${icon('play', 'i-play')}</button>
  </div>
  <div class="container hero__inner">
    <div>
      <p class="kicker" data-hero="fade">Hunting safaris · Rustenburg, South Africa</p>
      <h1 aria-label="Leave your footprint in Africa"><span class="line"><span data-hero="line">Leave your</span></span><span class="line"><span data-hero="line"><em>footprint</em> in</span></span><span class="line"><span data-hero="line">Africa</span></span></h1>
      <p class="hero__lede" data-hero="fade">Professional guided hunting safaris in South Africa's North West province, with cross-border Namibia hunts on request.</p>
      <div class="hero__cta" data-hero="fade"><a class="btn" href="${CONTACT}" data-track="enquire">Book a hunt ${icon('arrow-right')}</a><a class="btn btn--ghost" href="${P.packages.path}">View packages</a></div>
    </div>
  </div>
</section>

<div class="band"><div class="container"><ul class="band__list" role="list" data-reveal="stagger">
      <li><b>Plains game</b><span>Ethical selection</span></li>
      <li><b>Rustenburg</b><span>Privately run reserve, North West</span></li>
      <li><b>Namibia</b><span>Cross-border safaris on request</span></li>
    </ul></div></div>

<section class="section" aria-labelledby="intro-h"><div class="container">
  ${sectionHead('Hunting safaris in South Africa', '<span id="intro-h">Professionally guided <em>hunting safaris</em></span>', 'Ripley Safaris offers guided plains game hunting from a privately run reserve at Boekenhoutfontein, near Rustenburg — one dedicated professional hunter for every booking, thatch-and-stone lodging and fixed-price packages.', ' section-head--split')}
  <div class="plan-grid">${plan}</div>
</div></section>

<section class="section section--alt" id="about" aria-labelledby="about-h"><div class="container about">
  <div class="about__text prose" data-reveal="stagger">
    <span class="kicker">About Ripley Safaris</span>
    <h2 id="about-h">Where history meets <em>the bushveld</em></h2>
    ${S.about.map(p => `<p>${p}</p>`).join('\n    ')}
    <div class="about__note">${icon('globe')}<p>${S.crossBorder.replace('cross-border hunting safaris into Namibia', `<a href="${P.namibia.path}">cross-border hunting safaris into Namibia</a>`)}</p></div>
    <p style="margin-top:2rem"><a class="link-arrow" href="${P.about.path}">More about Ripley Safaris ${icon('arrow-right')}</a></p>
  </div>
  <figure class="about__media">${ph('lodge-night-entrance', { sizes: '(min-width:62rem) 40vw, 100vw', alt: 'The lodge entrance glowing at night among the trees', ratio: '4x5', pos: '50% 50%' })}<figcaption class="ph-caption">The lodge entrance at night</figcaption></figure>
</div></section>

<section class="section" id="species" aria-label="Species"><div class="container">
  ${sectionHead('Species', 'The <em>animals</em>', 'Twenty species. Open any species for habitat notes, the difficulty rating from our professional hunters and the package that includes it.', ' section-head--split')}
  <div class="sp-grid">${cards}</div>
  <p style="margin-top:3rem" data-reveal="fade"><a class="link-arrow" href="/species/">Browse the full species directory ${icon('arrow-right')}</a></p>
</div></section>

<section class="section section--alt" aria-labelledby="pk-h"><div class="container">
  ${sectionHead('Hunting packages', 'Choose your <em>safari</em>', 'Three fixed-price safaris, or let us build a custom itinerary around the trophies you want most.', ' section-head--split')}
  <div class="pkg-grid">${pkgs}</div>
  <p style="margin-top:3rem" data-reveal="fade"><a class="link-arrow" href="${P.packages.path}">Daily rates, inclusions &amp; exclusions ${icon('arrow-right')}</a> &nbsp; <a class="link-arrow" href="${P.cost.path}">Safari cost guide ${icon('arrow-right')}</a></p>
</div></section>

<section class="section" aria-labelledby="film-h"><div class="container film">
  <div class="film__frame" data-film>
    <img class="film__poster" src="${film.poster.startsWith('/') ? film.poster : R + film.poster}" alt="" width="405" height="720" loading="lazy" decoding="async">
    <video muted loop playsinline preload="none" aria-label="Drone footage over the reserve at sunset" data-src="${film.mp4.startsWith('/') ? film.mp4 : R + film.mp4}"></video>
    <button type="button" class="film__toggle" data-film-toggle aria-label="Play or pause video">${icon('pause', 'i-pause')}${icon('play', 'i-play')}</button>
  </div>
  <div class="film__text prose" data-reveal="stagger"><span class="kicker">From the air</span><h2 id="film-h">The reserve, <em>from above</em></h2>
    <p>Drone footage across the property — open bushveld, giraffe at sunset and the land that makes every hunt feel like an expedition.</p>
    <p style="margin-top:2rem"><a class="link-arrow" href="/gallery/">More photography &amp; film ${icon('arrow-right')}</a></p></div>
</div></section>

<section class="section section--alt" aria-labelledby="lodge-h"><div class="container">
  ${sectionHead('The Lodge', '<span id="lodge-h">The place <em>between</em> the hunt</span>', 'Thatch and stone-built lodging, a traditional boma and a reserve with more than a century of history around it.', ' section-head--split')}
  <div class="lodge-grid">${lodgeCards}</div>
  <p style="margin-top:3rem" data-reveal="fade"><a class="link-arrow" href="${P.lodge.path}">Hunting lodge near Rustenburg ${icon('arrow-right')}</a></p>
</div></section>

<section class="section" aria-labelledby="mosaic-h"><div class="container">
  ${sectionHead('Gallery', 'Moments <em>afield</em>')}
  <h3 id="mosaic-h" class="sr-only">Photo highlights</h3>
  <div class="mosaic" data-reveal="stagger">${mosaic}</div>
  <p style="margin-top:3rem"><a class="link-arrow" href="/gallery/">See the full gallery ${icon('arrow-right')}</a></p>
</div></section>

${contactSection()}`;
  return page({
    path: '/', title: 'Ripley Safaris | Hunting Safaris in South Africa & Namibia',
    description: 'Guided plains game hunting safaris near Rustenburg, South Africa, with cross-border Namibia hunts on request. Professional hunter, lodge, fixed-price packages.',
    active: 'home', body, preload, label: 'Home',
    jsonld: graph({ path: '/', name: 'Ripley Safaris | Hunting Safaris in South Africa & Namibia', description: 'Professionally guided plains game hunting safaris near Rustenburg, South Africa, with cross-border Namibia hunts on request.' }),
  });
}

// ---------- package card (shared by home + packages) ----------
function pkgCard(p) {
  return `
    <article class="pkg${p.featured ? ' pkg--featured' : ''}" id="${pkgAnchor(p)}" data-reveal="card">
      <span class="pkg__badge">${p.badge}</span><h3>${p.name}</h3>
      <p class="pkg__days">${icon('calendar-days')}${p.days}</p>
      <p class="pkg__price">${p.price}</p>
      <div class="pkg__list"><span class="pkg__animals-label">Includes</span><p class="pkg__animals">${p.animals}</p></div>
      <p class="pkg__desc">${p.desc}</p>
      <a class="btn" href="${P.contact.path}?package=${encodeURIComponent(p.name)}#enquiry" data-track="enquire">Enquire now ${icon('arrow-right')}</a>
    </article>`;
}

// ======================================================================================
// GENERIC CONTENT PAGE
// ======================================================================================
function sectionsHtml(sections) {
  return sections.map((s, i) => `
<section class="section${i % 2 ? ' section--alt' : ''}"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">${s.kicker}</span><h2>${s.h2}</h2></div>
  <div class="prose" data-reveal="stagger">${s.html}</div>
</div></section>`).join('');
}
function galleryStrip(ids) {
  return `<section class="section"><div class="container"><div class="strip">${ids.map(id => ph(id, { sizes: '(min-width:52rem) 25vw, 50vw', alt: manifestAlt[id] || 'Ripley Safaris lodge', ratio: '4x5', maxW: 1280 })).join('')}</div></div></section>`;
}
const manifestAlt = { 'lodge-bedroom': 'Stone and thatch lodge cottage with a timber bench and a garden path', 'lodge-boma-lounge': 'A table laid for dinner beside the fire in the boma at night', 'river-suite': 'River-view suite at the lodge', 'infinity-pool': 'Infinity pool at the lodge' };

function contentPage(key, { activeKey = '', extraBefore = '', extraAfter = '', extraLd = [], schemaType = 'WebPage', label } = {}) {
  const c = P[key];
  const crumbs = [['Home', '/'], [strip(c.h1), c.path]];
  const fq = c.faqIds ? pickFaqs(c.faqIds) : null;
  const body = `${pageHero({ kicker: c.kicker, h1: c.h1, lede: c.lede, hero: c.hero, crumbs })}
${extraBefore}
${c.sections ? sectionsHtml(c.sections) : ''}
${c.gallery ? galleryStrip(c.gallery) : ''}
${extraAfter}
${fq ? faqBlock(fq, c.faqIds === 'all' ? 'Twenty questions, <em>answered</em>' : 'Common <em>questions</em>') : ''}
${ctaBand({ title: c.cta.title, text: c.cta.text, imgId: 'image00245', pos: '40% 60%' })}`;
  const extra = [...extraLd];
  if (fq && c.faqIds === 'all') extra.push(faqSchema(fq));
  return page({
    path: c.path, title: c.title, description: c.description, active: activeKey, body, preload: preloadHero(c.hero.id), label: label || strip(c.h1), ogAlt: c.hero.alt,
    jsonld: graph({ path: c.path, name: c.title, description: c.description, type: schemaType, crumbs, extra }),
  });
}

// ======================================================================================
// PAGES
// ======================================================================================
function packagesPage() {
  const c = P.packages;
  const pkgs = S.packages.map(p => pkgCard(p)).join('');
  const row = p => { const [dur, note] = p.days.split(' · '); return `<tr><th scope="row"><a href="#${pkgAnchor(p)}">${p.name}</a></th><td>${dur}</td><td>${p.price}</td><td>${p.animals}</td><td>${note || '—'}</td></tr>`; };
  const before = `
<section class="section"><div class="container">
  ${sectionHead('Featured packages', 'Three South Africa <em>hunting packages</em>', 'Every package includes a dedicated professional hunter, lodge accommodation, meals and airport transfers. Prices are in US dollars and listed prices exclude the items shown under “Exclusive” below.')}
  <div class="pkg-grid">${pkgs}</div>
</div></section>
<section class="section section--alt" aria-labelledby="cmp-h"><div class="container">
  ${sectionHead('Compare', '<span id="cmp-h">Compare the <em>safaris</em></span>')}
  <div class="table-wrap" data-reveal="fade"><table class="data-table"><caption class="sr-only">Comparison of Ripley Safaris hunting packages</caption><thead><tr><th scope="col">Package</th><th scope="col">Duration</th><th scope="col">Listed price</th><th scope="col">Animals listed</th><th scope="col">Notes</th></tr></thead><tbody>${S.packages.map(row).join('')}</tbody></table></div>
</div></section>`;
  const after = `
<section class="section section--alt" aria-labelledby="rates-h"><div class="container">
  ${sectionHead('Daily rates', '<span id="rates-h">Custom safari <em>daily rates</em></span>', 'For custom safaris, daily rates apply per day on the reserve. Trophy fees for each animal are quoted separately on request.')}
  <div class="rates" data-reveal="stagger">${S.rates.map(r => `<div class="rate"><span class="rate__label">${r.label}</span><span class="rate__value">${r.value}</span><span class="rate__sub">${r.sub}</span></div>`).join('')}</div>
</div></section>
<section class="section" aria-labelledby="ie-h"><div class="container">
  ${sectionHead("What's included", '<span id="ie-h">Inclusive &amp; <em>exclusive</em></span>')}
  <div class="ie">
    <div data-reveal="fade"><h3>${icon('circle-check')}Inclusive</h3><ul role="list">${S.inclusive.map(i => `<li>${icon('check')}<span>${i}</span></li>`).join('')}</ul></div>
    <div class="ie--ex" data-reveal="fade"><h3>${icon('circle-x')}Exclusive</h3><ul role="list">${S.exclusive.map(i => `<li>${icon('x')}<span>${i}</span></li>`).join('')}</ul></div>
  </div>
</div></section>
<section class="section section--alt" aria-labelledby="book-h"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">Booking</span><h2 id="book-h">How booking <em>works</em></h2></div>
  <div class="prose" data-reveal="stagger">
    <ol class="tips" role="list"><li><span><strong>Enquire.</strong> Send the <a href="${CONTACT}">enquiry form</a>, WhatsApp or email with your dates, group size and target species.</span></li><li><span><strong>Receive a written quote.</strong> It lists the package or daily rate, trophy fees where they apply and every exclusion. Payment arrangements and conditions are set out in your quote.</span></li><li><span><strong>Confirm and plan.</strong> Once confirmed we help with arrival logistics — see <a href="${P.travel.path}">travel planning</a>.</span></li></ol>
    <p><strong>Customising a safari.</strong> Want a different species mix or length of stay? Custom safaris are charged at the daily rates above plus trophy fees. You can also enquire about ${S.enquireTags.map(t => t.replace(/ — /, ' ')).join(', ').toLowerCase().replace('rw/sci', 'RW/SCI')} (subject to confirmation of availability). The <a href="${P.cost.path}">cost guide</a> explains each cost in detail.</p>
    <p>${S.crossBorder.replace('cross-border hunting safaris into Namibia', `<a href="${P.namibia.path}">cross-border hunting safaris into Namibia</a>`)}</p>
  </div>
</div></section>`;
  const offers = S.packages.map(p => serviceNode(p.name, `${p.days.split(' · ')[0]}: ${p.desc} Includes ${p.animals}. Items listed as exclusions on the page are not included.`, c.path + '#' + pkgAnchor(p), { '@type': 'Offer', price: p.price.replace(/[^0-9.]/g, ''), priceCurrency: 'USD', url: abs(c.path) || undefined }));
  const crumbs = [['Home', '/'], ['Packages', c.path]];
  const fq = [...pickFaqs(c.faqIds), ...c.extraFaqs];
  const body = `${pageHero({ kicker: c.kicker, h1: c.h1, lede: c.lede, hero: c.hero, crumbs })}${before}${after}${faqBlock(fq)}
${ctaBand({ title: c.cta.title, text: c.cta.text, imgId: 'image00245', pos: '40% 60%' })}`;
  return page({ path: c.path, title: c.title, description: c.description, active: 'packages', body, preload: preloadHero(c.hero.id), label: 'Packages', ogAlt: c.hero.alt, jsonld: graph({ path: c.path, name: c.title, description: c.description, type: 'CollectionPage', crumbs, extra: offers }) });
}

function costPage() {
  const c = P.cost;
  const money = n => '$' + n.toLocaleString('en-US');
  const before = `
<section class="section"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">The short answer</span><h2>What it <em>costs</em></h2></div>
  <div class="prose" data-reveal="stagger">
    <div class="callout"><p><strong>Ripley Safaris’ fixed-price packages cost US$5,000 (6 days), US$7,000 (8 days) and US$11,000 (10 days).</strong> Custom safaris are charged at US$450 per day for one hunter with one professional hunter, or US$400 per hunter per day for two hunters sharing one. Flights, shipping and taxidermy, rifle hire and ammunition, VAT and the trophy handling fee are extra.</p></div>
    <p>The right budget depends on the length of your trip, the species you want and how you plan to ship your trophies home. Below is exactly what we publish, and what to plan for beyond it. Always request a written quote that itemises everything.</p>
  </div>
</div></section>
<section class="section section--alt" aria-labelledby="pp-h"><div class="container">
  ${sectionHead('Packages', '<span id="pp-h">Package <em>prices</em></span>')}
  <div class="table-wrap" data-reveal="fade"><table class="data-table"><caption class="sr-only">Ripley Safaris package prices</caption><thead><tr><th scope="col">Package</th><th scope="col">Duration</th><th scope="col">Price (US$)</th><th scope="col">Animals listed</th></tr></thead><tbody>${S.packages.map(p => `<tr><th scope="row"><a href="${P.packages.path}#${pkgAnchor(p)}">${p.name}</a></th><td>${p.days.split(' · ')[0]}</td><td>${p.price}</td><td>${p.animals}</td></tr>`).join('')}</tbody></table></div>
</div></section>
<section class="section"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">Understanding the numbers</span><h2>Daily rates vs <em>trophy fees</em></h2></div>
  <div class="prose" data-reveal="stagger">
    <p>A <strong>daily rate</strong> pays for your time on the reserve: your professional hunter, hunting vehicle, lodging, meals and staff. A <strong>trophy fee</strong> is a separate charge for each animal you take. Fixed packages bundle the listed animals into one price; on a custom safari you pay the daily rate plus the trophy fee for each animal. Trophy fees are quoted per species on request.</p>
    <p>Any animal wounded and found or lost is considered hunted, and the full fee applies. Current daily rates:</p>
    <div class="rates" style="margin-top:1.5rem">${S.rates.map(r => `<div class="rate"><span class="rate__label">${r.label}</span><span class="rate__value">${r.value}</span><span class="rate__sub">${r.sub}</span></div>`).join('')}</div>
  </div>
</div></section>
<section class="section section--alt" aria-labelledby="ie-h"><div class="container">
  ${sectionHead("What's included", '<span id="ie-h">Inclusive &amp; <em>exclusive</em></span>')}
  <div class="ie">
    <div data-reveal="fade"><h3>${icon('circle-check')}Inclusive</h3><ul role="list">${S.inclusive.map(i => `<li>${icon('check')}<span>${i}</span></li>`).join('')}</ul></div>
    <div class="ie--ex" data-reveal="fade"><h3>${icon('circle-x')}Exclusive</h3><ul role="list">${S.exclusive.map(i => `<li>${icon('x')}<span>${i}</span></li>`).join('')}</ul></div>
  </div>
</div></section>
<section class="section"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">Budgeting</span><h2>Other costs to <em>plan for</em></h2></div>
  <div class="prose" data-reveal="stagger">
    <ul class="checks" role="list"><li><strong>International flights</strong> to South Africa, and any internal flights.</li><li><strong>Entry documents</strong> — passport validity and any visa for your nationality.</li><li><strong>Firearm</strong> — a temporary import permit if you bring your own rifle, or rifle hire and ammunition on arrival.</li><li><strong>Trophy handling, shipping and taxidermy</strong>, plus your home country’s import permits.</li><li><strong>VAT</strong>, which is not included in package prices.</li><li><strong>Day fee for the day of arrival</strong> and the first night in camp.</li><li><strong>Additional meals and alcoholic beverages</strong> beyond those included.</li><li><strong>Additional permits</strong> for certain requested species, and local transfers or extra activities.</li><li><strong>Insurance</strong> for travel, health and trophies.</li><li><strong>Gratuities</strong>, at your discretion.</li></ul>
  </div>
</div></section>
<section class="section section--alt"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">Worked illustration</span><h2>How a custom safari <em>adds up</em></h2></div>
  <div class="prose" data-reveal="stagger">
    <p><em>Illustration only — it uses the published daily rates and is not a quote.</em> A custom 7-day safari for one hunter with one professional hunter is 7 × ${money(450)} = <strong>${money(7 * 450)}</strong> in daily rates. A non-hunting partner joining as an observer adds 7 × ${money(350)} = <strong>${money(7 * 350)}</strong>. To that you add the trophy fee for each animal you take, and the exclusions above. For comparison, the 6-day Beginners Safari at US$5,000 bundles four animals into the price.</p>
    <p>When comparing outfitters, check: the daily rate and what it covers, whether trophy fees and licences are included, VAT, trophy handling fees, how wounded animals are charged, and what happens if you hunt fewer animals than listed.</p>
  </div>
</div></section>`;
  return contentPage('cost', { extraBefore: before, activeKey: 'packages', label: 'Hunting safari cost' });
}

function lodgePage() { return contentPage('lodge', { activeKey: 'about', label: 'Hunting lodge Rustenburg' }); }

function contactPage() {
  const c = P.contact;
  const crumbs = [['Home', '/'], ['Contact', c.path]];
  const body = `${pageHero({ kicker: c.kicker, h1: c.h1, lede: c.lede, hero: c.hero, crumbs })}
${contactSection()}
<section class="section section--alt"><div class="container content-sec">
  <div class="content-sec__head" data-reveal="stagger"><span class="kicker">Find us</span><h2>Visit the <em>reserve</em></h2></div>
  <div class="prose" data-reveal="stagger"><p>${S.business.addressFull}.</p><p><a class="link-arrow" href="${S.business.mapsHref}" target="_blank" rel="noopener">Open in Google Maps ${icon('arrow-right')}</a></p>
  <p>Planning travel? Read <a href="${P.travel.path}">travel planning</a> and the <a href="${P.faq.path}">FAQ</a>. Hunters are welcome to enquire about fishing and videography as well, subject to confirmation of availability.</p></div>
</div></section>`;
  return page({ path: c.path, title: c.title, description: c.description, active: 'contact', body, preload: preloadHero(c.hero.id), label: 'Contact', ogAlt: c.hero.alt, jsonld: graph({ path: c.path, name: c.title, description: c.description, type: 'ContactPage', crumbs }) });
}

function southAfricaPage() {
  const c = P.southAfrica;
  const svc = serviceNode('Hunting safaris in South Africa', c.description, c.path);
  return contentPage('southAfrica', { activeKey: 'southafrica', extraLd: [svc], label: 'Hunting safaris South Africa' });
}
function namibiaPage() {
  const c = P.namibia;
  const svc = { ...serviceNode('Cross-border hunting safaris into Namibia (on request)', c.description, c.path), areaServed: [{ '@type': 'Country', name: 'Namibia' }] };
  return contentPage('namibia', { activeKey: 'namibia', extraLd: [svc], label: 'Hunting safaris Namibia' });
}

function privacyPage() {
  const b = S.business;
  const body = `<section class="section" style="padding-top:calc(var(--header-h) + 3rem)"><div class="container content-sec"><div class="content-sec__head"><span class="kicker">Privacy</span><h1 style="font-size:var(--fs-h2)">Privacy <em>information</em></h1></div>
  <div class="prose">
  <p><strong>Who we are.</strong> Ripley Safaris, ${b.addressFull}. Contact: <a href="mailto:${b.email}">${b.email}</a>, ${b.phone}.</p>
  <p><strong>Enquiries.</strong> If you send an enquiry (form, email or WhatsApp) we use the details you provide — such as your name, contact details, country, travel dates and hunting interests — only to reply to you, prepare a quote and arrange your safari. By default the form opens your own email program with the message pre-written; if the site is configured with a form service, your enquiry is sent to that service and forwarded to us.</p>
  <p><strong>Analytics.</strong> If analytics is enabled on this site, we use Google Analytics 4 to understand which pages and enquiry buttons are used. It is switched off until you choose “Accept” on the consent notice, and you can decline. We do not sell your data.</p>
  <p><strong>Your rights.</strong> You may ask us to access, correct or delete the personal information we hold about you by emailing us.</p>
  <p><em>This notice is a plain-language summary and should be reviewed by the business owner (and, where required, a legal adviser) against the services actually in use.</em></p>
  </div></div></section>`;
  return page({ path: '/privacy/', title: 'Privacy Information | Ripley Safaris', description: 'How Ripley Safaris uses the information you send in an enquiry and how optional analytics works.', active: '', body, noindex: true, label: 'Privacy' });
}

function notFoundPage() {
  const body = `<section class="section" style="padding-top:calc(var(--header-h) + 4rem)"><div class="container content-sec"><div class="content-sec__head"><span class="kicker">Error 404</span><h1 style="font-size:var(--fs-h2)">That page <em>wandered off</em></h1></div>
  <div class="prose"><p>We could not find the page you were looking for. Try one of these instead:</p>
  <ul class="checks" role="list"><li><a href="/">Home</a></li><li><a href="${P.southAfrica.path}">Hunting safaris in South Africa</a></li><li><a href="${P.packages.path}">Packages &amp; daily rates</a></li><li><a href="/species/">Species directory</a></li><li><a href="${P.contact.path}">Contact us</a></li></ul></div></div></section>`;
  return page({ path: '/404.html', title: 'Page not found | Ripley Safaris', description: 'This page could not be found. Browse Ripley Safaris’ hunting safaris, packages and species.', active: '', body, noindex: true, label: '404' });
}

// ---------- gallery ----------
function galleryPage() {
  const items = galleryRaw.map(it => {
    const file = it.full.split('/').pop();
    const base = { ...it, file, cap: it.caption || it.alt };
    if (it.media === 'video') { const v = manifest.videos[it.full]; if (!v) throw new Error('video missing ' + it.full); return { ...base, v }; }
    const id = slug(file);
    return { ...base, id, m: img(id) };
  });
  const counts = c => items.filter(i => c === 'all' || i.category === c).length;
  const cats = [['all', 'All'], ['hunting', 'Hunting'], ['wildlife', 'Wildlife'], ['lodge', 'Lodge & Suites'], ['reserve', 'On the Reserve']];
  const vp = p => (p.startsWith('/') ? p : R + p);
  const tiles = items.map(it => {
    if (it.v) {
      return `<button type="button" class="g-item" data-cat="${it.category}" data-kind="video" data-src="${it.v.mp4.replace(/^\//, '')}" data-caption="${attr(it.cap)}" data-cursor="view" style="--ar:9/16"><div class="ph" style="--ph-bg:#10150f"><img src="${vp(it.v.poster)}" alt="${attr(it.alt)} (video)" width="405" height="720" loading="lazy" decoding="async"></div><span class="g-play">${icon('play')}</span><span class="g-cap">${it.cap}</span></button>`;
    }
    const sizes = '(min-width:64rem) 33vw, (min-width:36rem) 50vw, 100vw';
    return `<button type="button" class="g-item" data-cat="${it.category}" data-kind="image" data-id="${it.id}" data-widths="${it.m.widths.join(',')}" data-jpg="${it.m.jpg}" data-w="${it.m.w}" data-h="${it.m.h}" data-caption="${attr(it.cap)}" data-alt="${attr(it.alt)}" data-cursor="view" style="--ar:${it.m.w}/${it.m.h}"><div class="ph" style="--ph-bg:${it.m.bg}">${deferredPicture(it.id, { sizes, alt: it.alt, maxW: 1280 })}</div><span class="g-cap">${it.cap}</span></button>`;
  }).join('\n');
  const body = `
<section class="page-hero" aria-labelledby="h1"><div class="hero__media" style="--pos:75% 50%">${picture('image00259', { sizes: '100vw', alt: 'Giraffes rising above the bushveld canopy beneath misty hills', eager: true, priority: true })}</div>
  <div class="container page-hero__inner">${crumbsHtml([['Home', '/'], ['Gallery', '/gallery/']])}<p class="kicker" data-hero="fade">Gallery</p><h1 id="h1" data-hero="fade">Wildlife, lodge &amp; <em>the reserve</em></h1>
  <p data-hero="fade">Wildlife, lodge life, and the reserve at Ripley Safaris — Rustenburg, North West, South Africa.</p></div></section>

<section class="section"><div class="container">
  <div class="filters" role="group" aria-label="Filter the gallery" data-filters>${cats.map(([k, l], i) => `<button type="button" class="filter" data-filter="${k}" aria-pressed="${i === 0}">${l}<small>${counts(k)}</small></button>`).join('')}</div>
  <p class="sr-only" role="status" aria-live="polite" data-filter-status></p>
  <div class="masonry" data-gallery data-root="${R}">${tiles}</div>
</div></section>

${ctaBand({ title: 'See it for <em>yourself</em>', text: 'Photographs only tell part of the story. Talk to our team about your own safari on the reserve.', imgId: 'image00245', pos: '40% 60%' })}

<div class="lightbox on-photo" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" data-lightbox>
  <div class="lightbox__bar"><span data-lb-count aria-live="polite"></span><button type="button" class="icon-btn" data-lb-close aria-label="Close viewer">${icon('x')}</button></div>
  <div class="lightbox__stage" data-lb-stage>
    <button type="button" class="icon-btn lightbox__nav lightbox__nav--prev" data-lb-prev aria-label="Previous">${icon('chevron-left')}</button>
    <div data-lb-media style="display:contents"></div>
    <button type="button" class="icon-btn lightbox__nav lightbox__nav--next" data-lb-next aria-label="Next">${icon('chevron-right')}</button>
  </div>
  <p class="lightbox__cap" data-lb-cap></p>
</div>`;
  const t = 'Gallery | Ripley Safaris — Wildlife, Lodge & Reserve';
  const d = 'Photo and film gallery of Ripley Safaris — wildlife, hunting moments, the lodge and the reserve near Rustenburg, North West, South Africa.';
  return page({ path: '/gallery/', title: t, description: d, active: 'gallery', body, preload: preloadHero('image00259'), label: 'Gallery', jsonld: graph({ path: '/gallery/', name: t, description: d, type: 'CollectionPage', crumbs: [['Home', '/'], ['Gallery', '/gallery/']] }) });
}

// ---------- species directory + pages ----------
function speciesIndex() {
  const group = (title, list, lede) => list.length ? `<div class="sp-group" data-reveal="stagger"><h3>${title}</h3><p>${lede}</p></div><div class="sp-grid">${list.map(s => `
    <a class="sp-card" href="${s.path}" data-cursor="view" aria-label="${attr(s.name)} hunting — ${attr(s.level)}">
      ${ph(s.photo.id, { sizes: '(min-width:64rem) 20rem, (min-width:40rem) 33vw, 50vw', alt: s.photo.alt, ratio: '3x2', pos: s.photo.pos, reveal: false, maxW: 1280 })}
      <div class="sp-card__body"><div><h3>${s.name}</h3><span class="sp-card__level">${s.level}</span></div></div>
    </a>`).join('')}</div>` : '';
  const plains = species.filter(s => s.kind === 'Plains game'), dang = species.filter(s => s.kind === 'Dangerous game'), nam = species.filter(s => s.region === 'namibia');
  const body = `
<section class="page-hero" aria-labelledby="h1"><div class="hero__media" style="--pos:60% 50%">${picture('image00249', { sizes: '100vw', alt: 'Greater kudu bull with spiralled horns in thick green bush', eager: true, priority: true })}</div>
  <div class="container page-hero__inner">${crumbsHtml([['Home', '/'], ['Species', '/species/']])}<p class="kicker" data-hero="fade">Species directory</p><h1 id="h1" data-hero="fade">Hunting species in <em>South Africa</em> &amp; Namibia</h1>
  <p data-hero="fade">Twenty species, each with habitat notes, a difficulty rating from our professional hunters and the packages that include it.</p></div></section>
<section class="section"><div class="container">
  <div class="prose" data-reveal="stagger"><p>Choose a species to read about its habitat, how it is hunted and how it fits into a Ripley Safaris package. <strong>Availability, numbers and trophy fees are confirmed individually when you request a quote</strong> — appearing in this directory does not guarantee that a species is available on every date. Looking for a combined itinerary? See <a href="${P.namibia.path}">hunting safaris in Namibia</a>.</p></div>
  ${group('Plains game · South Africa', plains, 'Antelope and other non-dangerous species, hunted on the reserve near Rustenburg.')}
  ${group('Dangerous game · South Africa', dang, 'Listed as price on request — for experienced hunters; confirm availability and arrangements with our team.')}
  ${group('Cross-border · Namibia', nam, 'Arranged on request as part of a Namibia hunt.')}
</div></section>
${ctaBand({ title: 'Tell us which <em>species</em> you want', text: 'Send your target species and dates and we will confirm availability and send a quote.', imgId: 'image00245', pos: '40% 60%' })}`;
  const t = 'Hunting Species in South Africa & Namibia | Ripley Safaris';
  const d = 'Species directory: 20 animals from impala and blesbok to kudu, nyala and sable — habitat, difficulty and packages for hunting near Rustenburg, South Africa.';
  const list = { '@type': 'ItemList', name: 'Ripley Safaris hunting species', itemListElement: species.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, ...(SITE ? { url: abs(s.path) } : {}) })) };
  return page({ path: '/species/', title: t, description: d, active: 'species', body, preload: preloadHero('image00249'), label: 'Species directory', jsonld: graph({ path: '/species/', name: t, description: d, type: 'CollectionPage', crumbs: [['Home', '/'], ['Species', '/species/']], extra: [list] }) });
}

function speciesPage(s, i) {
  const prev = species[(i - 1 + species.length) % species.length], next = species[(i + 1) % species.length];
  const m = img(s.photo.id);
  const native = s.native ? `--native:${m.w}px` : '';
  const raw = s.raw;
  const about = fixNames(raw.about);
  const sciShort = s.sci.replace(/ \(.*\)/, '');
  const h1 = `${s.name} hunting in ${s.country}`;
  const title = `${s.name} Hunting in ${s.country} | Ripley Safaris`;
  const where = s.region === 'namibia' ? 'as a cross-border Namibia hunt' : 'near Rustenburg, South Africa';
  const desc = clip(`${s.name} (${sciShort}) hunting with Ripley Safaris ${where}. Difficulty: ${s.level}. Habitat, hunting tips, packages and how to enquire.`, 158);
  const pk = s.pkgs.map(k => pkgById[k]);
  const pkList = pk.length
    ? `<ul class="checks" role="list">${s.pkgs.map(k => `<li><a href="${P.packages.path}#${pkgAnchor(pkgById[k])}">${pkgById[k].name}</a> — ${pkgById[k].days.split(' · ')[0]}, ${pkgById[k].price}${s.pkgNote?.[k] ? ` (${s.pkgNote[k]})` : ''}</li>`).join('')}</ul>`
    : `<p>No fixed package lists this species. It can be arranged on a <a href="${P.cost.path}">custom safari</a> at the daily rates, with a trophy fee quoted on request.</p>`;
  const avail = s.region === 'namibia'
    ? `<p>${s.name} is listed with Ripley Safaris as a <strong>cross-border species</strong>: it is arranged as part of a Namibia hunt on request, rather than on the Rustenburg property. The hunting area, dates, fees and permits are confirmed individually — see <a href="${P.namibia.path}">hunting safaris in Namibia</a>.</p>`
    : s.kind === 'Dangerous game'
      ? `<p>${s.name} is listed with Ripley Safaris as <strong>dangerous game</strong>, with the trophy fee on request. It is for experienced hunters; availability, arrangements and requirements are confirmed with our team before you book.</p>`
      : `<p>${s.name} is listed by Ripley Safaris for South Africa. Availability and numbers vary with season and property, so we confirm them in your written quote. Trophy fees are quoted per species on request.</p>`;
  const faqItems = [
    ...s.faq,
    [`How difficult is it to hunt ${s.name.toLowerCase().replace("burchell's", "Burchell’s")}?`, `Our professional hunters rate it “${s.level}”${s.note ? ` — ${s.note.toLowerCase()}` : ''}.`, `<p>Difficulty depends on terrain, weather and the individual animal. Your professional hunter will brief you before the hunt. See the <a href="${P.plainsGame.path}">plains game hunting guide</a>.</p>`],
    [`How do I enquire about hunting ${s.name.toLowerCase().replace("burchell's", 'Burchell’s')}?`, 'Send the enquiry form with your dates and target species, or message us on WhatsApp.', `<p><a href="${P.contact.path}?species=${encodeURIComponent(s.name)}#enquiry">Enquire about ${s.name}</a>, call ${S.business.phone} or email <a href="mailto:${S.business.email}">${S.business.email}</a>.</p>`],
  ];
  const rel = s.related.map(r => bySlugOld[r] || species.find(x => x.slug.startsWith(r))).filter(Boolean);
  const relCards = rel.map(r => `<a class="sp-card" href="${r.path}" aria-label="${attr(r.name)} hunting">${ph(r.photo.id, { sizes: '(min-width:52rem) 20rem, 50vw', alt: r.photo.alt, ratio: '3x2', pos: r.photo.pos, reveal: false, maxW: 1280 })}<div class="sp-card__body"><div><h3>${r.name}</h3><span class="sp-card__level">${r.level}</span></div></div></a>`).join('');
  const crumbs = [['Home', '/'], ['Species', '/species/'], [s.name, s.path]];
  const body = `
<section class="species-hero"><div class="container species-hero__inner">
  <div>
    ${crumbsHtml(crumbs)}
    <p class="kicker" data-hero="fade">${icon('map-pin')} ${s.kind} · ${s.country}</p>
    <h1 data-hero="fade">${h1}</h1>
    <p class="difficulty" data-hero="fade">${icon('target')}<span>${raw.difficulty.replace('–', '—')}</span></p>
  </div>
  <figure class="species-photo" style="${native}" data-hero="fade">${ph(s.photo.id, { sizes: '(min-width:62rem) 50vw, 100vw', alt: s.photo.alt, ratio: s.native ? '' : '3x2', pos: s.photo.pos, cls: s.native ? 'ph--native' : '', eager: true, priority: true, reveal: false })}</figure>
</div></section>

<section class="section"><div class="container species-body">
  <aside class="species-aside" aria-label="Facts">
    <dl class="facts"><div><dt>Common name</dt><dd>${s.name}</dd></div><div><dt>Scientific name</dt><dd><i>${s.sci}</i></dd></div><div><dt>Also known as</dt><dd>${s.alt}</dd></div><div><dt>Category</dt><dd>${s.kind}</dd></div><div><dt>Difficulty</dt><dd>${s.level}</dd></div><div><dt>Hunted in</dt><dd>${s.region === 'namibia' ? 'Namibia (cross-border, on request)' : 'South Africa — Rustenburg, North West'}</dd></div></dl>
    <a class="btn" href="${P.contact.path}?species=${encodeURIComponent(s.name)}#enquiry" data-track="enquire" style="margin-top:1.5rem">Enquire about ${s.name} ${icon('arrow-right')}</a>
  </aside>
  <div class="prose" data-reveal="stagger">
    <h2>About the ${s.name}</h2><p>${about}</p>
    <h2 style="margin-top:3rem">Habitat and distribution</h2><p>${s.habitat}</p>
    <h2 style="margin-top:3rem">Hunting experience</h2>
    <ol class="tips" role="list">${raw.tips.map(t => `<li><span>${fixNames(t)}</span></li>`).join('')}</ol>
    <h2 style="margin-top:3rem">Availability with Ripley Safaris</h2>${avail}
    <h2 style="margin-top:3rem">Packages that include it</h2>${pkList}
    <h2 style="margin-top:3rem">Regulations, permits and trophy export</h2>
    <p>Hunting and trophy export are regulated. ${s.region === 'namibia' ? `Namibian hunting licences, firearm rules and export permits are administered by ${EXT.meft}.` : `Hunting licence fees are included in Ripley Safaris’ package prices; trophy export documentation and your own country’s import rules are your responsibility to plan — see ${EXT.dffe} and ${EXT.cites}.`} Conservation status can be checked on the ${EXT.iucn}. Read our <a href="${P.travel.path}">travel planning</a> checklist.</p>
    <h2 style="margin-top:3rem">When to hunt</h2>
    <p>Many international hunters visit in the cooler, drier months (roughly May to September), but dates can be arranged year-round — ask us about your preferred dates.</p>
  </div>
</div></section>

${faqBlock(faqItems, `${s.name} <em>questions</em>`, 'FAQ')}

<section class="section"><div class="container">
  ${sectionHead('Related species', 'You may also <em>like</em>')}
  <div class="sp-grid sp-grid--3">${relCards}</div>
  <p style="margin-top:2.5rem"><a class="link-arrow" href="/species/">All species ${icon('arrow-right')}</a></p>
</div></section>

<nav class="pager" aria-label="More species"><a href="${prev.path}" rel="prev"><small>← Previous species</small><span>${prev.name}</span></a><a class="next" href="${next.path}" rel="next"><small>Next species →</small><span>${next.name}</span></a></nav>

${ctaBand({ title: `Ready to hunt the <em>${s.name}?</em>`, text: raw.ctaText, imgId: 'image00245', pos: '40% 60%', params: `?species=${encodeURIComponent(s.name)}` })}`;
  return page({ path: s.path, title, description: desc, active: 'species', body, preload: preloadHero(s.photo.id, '(min-width:62rem) 50vw, 100vw'), label: `${s.name} hunting`, ogAlt: s.photo.alt, jsonld: graph({ path: s.path, name: title, description: desc, crumbs }) });
}

// ======================================================================================
// BUILD
// ======================================================================================
const out = {};
add0(home()); add0(southAfricaPage()); add0(contentPage('plainsGame', { activeKey: 'southafrica', label: 'Plains game hunting' })); add0(namibiaPage()); add0(packagesPage()); add0(lodgePage());
add0(costPage()); add0(contentPage('faq', { activeKey: '', schemaType: 'FAQPage', label: 'Hunting safari FAQ' })); add0(contentPage('travel', { label: 'Travel planning' })); add0(contentPage('ethics', { label: 'Ethical hunting and conservation' }));
add0(contentPage('about', { activeKey: 'about', schemaType: 'AboutPage', label: 'About Ripley Safaris' })); add0(contactPage()); add0(galleryPage()); add0(speciesIndex());
species.forEach((s, i) => add0(speciesPage(s, i)));
add0(privacyPage()); add0(notFoundPage());
function add0(html) { out[registry.at(-1).file] = html; }

// remove previously generated legacy files so no stale / duplicate pages remain
for (const f of ['packages.html', 'gallery.html']) fs.rmSync(f, { force: true });
fs.rmSync('animals', { recursive: true, force: true });
for (const [f, html] of Object.entries(out)) { fs.mkdirSync(path.dirname(f) || '.', { recursive: true }); fs.writeFileSync(f, html); }
fs.writeFileSync('data/pages.json', JSON.stringify(Object.keys(out)));
console.log('pages generated:', Object.keys(out).length);

// ---------- crawl / discovery files ----------
fs.mkdirSync('public', { recursive: true });
const indexable = registry.filter(r => r.indexable);
if (SITE) {
  fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map(r => `  <url><loc>${SITE}${r.path}</loc></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log('sitemap.xml + robots.txt written for', SITE, `(${indexable.length} URLs)`);
} else {
  fs.writeFileSync('public/robots.txt', 'User-agent: *\nAllow: /\n');
  fs.rmSync('public/sitemap.xml', { force: true });
  fs.rmSync('public/llms.txt', { force: true });
  console.warn('\n⚠  SITE_URL is not set: canonical URLs, absolute Open Graph URLs, structured-data URLs and sitemap.xml are NOT generated.\n   Set SITE_URL=https://your-domain before the production build (see docs/06-deployment-and-tracking.md).\n');
}

// legacy URL → new URL (301)
const redirects = [['/index.html', '/'], ['/packages.html', P.packages.path], ['/packages', P.packages.path], ['/gallery.html', '/gallery/'], ['/gallery', '/gallery/'], ['/animals/', '/species/'], ['/animals', '/species/'],
  ...species.map(s => [`/animals/${s.old}.html`, s.path])];
const seen = new Set(); const uniq = redirects.filter(([a]) => !seen.has(a) && seen.add(a));
fs.writeFileSync('public/_redirects', uniq.map(([a, b]) => `${a} ${b} 301`).join('\n') + '\n');
const htaccess = `# Ripley Safaris — Apache (e.g. Hostinger / cPanel). Generated by scripts/build-pages.mjs — do not edit by hand.
Options -MultiViews -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On
# force HTTPS
RewriteCond %{HTTPS} !=on
RewriteCond %{HTTP:X-Forwarded-Proto} !=https
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
# /folder/index.html -> /folder/
RewriteCond %{THE_REQUEST} \\s/+(.*/)?index\\.html[\\s?]
RewriteRule ^ /%1 [L,R=301,NE]
</IfModule>

# legacy URLs (301)
${uniq.filter(([a]) => !['/index.html', '/animals', '/animals/', '/packages', '/gallery'].includes(a)).map(([a, b]) => `Redirect 301 ${a} ${b}`).join('\n')}

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/plain application/xml
</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresDefault "access plus 1 hour"
ExpiresByType text/html "access plus 0 seconds"
ExpiresByType image/avif "access plus 1 year"
ExpiresByType image/webp "access plus 1 year"
ExpiresByType image/jpeg "access plus 1 year"
ExpiresByType image/png "access plus 1 year"
ExpiresByType video/mp4 "access plus 1 year"
ExpiresByType text/css "access plus 1 year"
ExpiresByType application/javascript "access plus 1 year"
ExpiresByType font/woff2 "access plus 1 year"
</IfModule>
<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
`;
fs.writeFileSync('public/.htaccess', htaccess);

// Vercel: redirects + caching headers (vercel.json lives at the repo root)
const vercel = {
  trailingSlash: true,
  redirects: uniq.filter(([a]) => !['/animals', '/packages', '/gallery'].includes(a)).map(([a, b]) => ({ source: a, destination: b, permanent: true })),
  headers: [
    { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/media/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    { source: '/(.*)', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
  ],
};
fs.writeFileSync('vercel.json', JSON.stringify(vercel, null, 2) + '\n');

// llms.txt — optional discovery aid for AI tools (NOT a ranking factor and not guaranteed to be used)
const link = r => `- [${r.label}](${SITE}${r.path}): ${r.description}`;
if (SITE) {
  const core = indexable.filter(r => !r.path.startsWith('/species/') || r.path === '/species/');
  fs.writeFileSync('public/llms.txt', `# Ripley Safaris

> Ripley Safaris — Professional Hunting Safaris in South Africa, with Cross-Border Hunting Arrangements into Namibia. Based at ${S.business.addressFull}. Telephone ${S.business.phone}; email ${S.business.email}.

Facts: guided plains game hunting on a privately run reserve near Rustenburg (North West, South Africa); dedicated professional hunter with every booking; thatch-and-stone lodge; fixed-price packages of 6, 8 and 10 days (US$5,000, US$7,000 and US$11,000) plus custom safaris at daily rates; Namibia hunts are arranged on request (cross-border), not on the Rustenburg property. Trophy fees are quoted per species on request.

## Key pages
${core.map(link).join('\n')}

## Species guides
${species.map(s => `- [${s.name}](${SITE}${s.path}): ${s.sci}; difficulty ${s.level}; ${s.region === 'namibia' ? 'cross-border (Namibia) on request' : s.kind.toLowerCase() + ' in South Africa'}.`).join('\n')}
`);
}
