# 7. Final technical audit report

## What was delivered
- **Architecture:** existing static generator + Vite retained (no migration — see doc 01). Clean, keyword-descriptive URLs; root-absolute links; 36 generated pages (34 indexable).
- **New pages (14):** `/hunting-safaris-south-africa/`, `/plains-game-hunting-south-africa/`, `/hunting-safaris-namibia/`, `/south-african-hunting-packages/` (replaces `/packages.html`), `/hunting-lodge-rustenburg/`, `/hunting-safari-cost/`, `/hunting-safari-faq/` (20 answer-first Q&As), `/travel-planning/`, `/ethical-hunting-and-conservation/`, `/about-ripley-safaris/`, `/contact/`, `/species/` (directory), plus `/privacy/` and `404.html` (both noindex).
- **Species:** all 20 species pages rebuilt at `/species/<name>-hunting-south-africa/` (Oryx/gemsbok at `/species/oryx-gemsbok-hunting-namibia/`, matching the owner's "Namibia · cross-border" label). Each has unique title/description, one H1, scientific + alternative names, habitat, owner-supplied difficulty and tips, an availability statement that distinguishes plains game / dangerous game / cross-border, package links, species FAQ, related species, enquiry CTA with pre-selected species. Trophy fees are **not** published (owner removed them earlier); seasons and permits are stated only in general terms with authority links.
- **Technical SEO:** unique titles/descriptions, canonical, hreflang (en, x-default), robots meta, OG/Twitter (with image alt), sitemap.xml, robots.txt, llms.txt (optional discovery aid, no ranking claim), 404, 301 map (27 legacy rules), caching/compression/HTTPS via `.htaccess`.
- **Structured data:** one `@graph` per page — LocalBusiness (real address, phone, email, areaServed South Africa + Namibia; no ratings, hours, socials, licences), WebSite, WebPage subtype, BreadcrumbList, Service (+ Offer for the three packages at the owner's USD prices), FAQPage on the FAQ page only. Article was deliberately not used (no verified author/dates).
- **Conversion:** per-page CTAs, WhatsApp links with pre-filled message, sticky mobile contact bar, enquiry form with all requested fields (+ target species, consent, honeypot + time trap, validation, status messages, `?species=`/`?package=` prefill).
- **Analytics prep:** opt-in GA4 via `VITE_GA_MEASUREMENT_ID` with Consent Mode and a consent notice; `whatsapp_click`, `phone_click`, `email_click`, `enquire_click`, `generate_lead` events; verification meta tags via env vars.
- **Performance fix:** font preload added after build (`scripts/postbuild.mjs`) — removed a font-swap CLS of 0.116 on the packages page.
- **Docs:** this folder (01–07).

## Tests actually performed
| Test | Result |
|---|---|
| `npm run build` (Vite production build, test domain) | Succeeded, 36 pages |
| `npm run qa` (`scripts/qa-check.mjs`) on built output | **Passed**: 36 pages — every internal link and anchor resolves, every referenced image/srcset asset exists, one H1 per page, unique titles and descriptions, canonical = sitemap URL, no unexpected noindex, all JSON-LD parses, all 34 sitemap URLs exist, no orphan pages, all redirect targets exist |
| Lighthouse 12 (headless Chrome, default mobile emulation, local preview server), final build | Home 98 / a11y 100 / BP 100 / SEO 100 (LCP 2.3 s, CLS 0.001, TBT 40–50 ms, 3 runs). Packages 97 (LCP 2.0 s, **CLS 0**, TBT 180 ms in that run). FAQ 99 (LCP 2.1 s, CLS 0). Earlier runs on Contact, South Africa and Greater Kudu pages: perf 98–99, a11y/BP/SEO 100 (before the font-preload change, CLS ≤ 0.026) |
| Mobile viewport (375×812) in browser pane | No horizontal overflow on packages, species and contact pages; sticky contact bar visible, desktop nav hidden; comparison table scrolls inside its wrapper |
| Form prefill (`/contact/?species=Greater%20Kudu&package=Deluxe%20Safari`) | Correct chips pre-selected |
| Console errors on pages visited | None |

## Not tested / not verified — be aware
- **Lab numbers only**, on localhost; no field Core Web Vitals (INP unmeasured). Run PageSpeed Insights on the live site.
- **Structured data was checked for valid JSON and consistent entities only**, not run through Google's Rich Results Test or validator.schema.org (they need a public URL). Do this after deployment.
- **Redirects, 404 and `.htaccess`** are generated and their targets checked, but not exercised on a real Apache/Netlify host (the local preview server does not apply them).
- **Form submission** was not tested end-to-end (no endpoint configured; default behaviour opens the visitor's email client).
- **GA4 / consent notice** not exercised (no measurement ID exists).
- Tablet and real-phone/iOS testing, screen-reader testing and the gallery lightbox on nested URLs were not done manually (gallery asset paths were made root-absolute and QA confirms the files exist).
- Keyword volumes, backlink data and competitor ranking keywords were **not obtainable** (no paid tools); see docs 02–03. No ranking or AI-citation improvement is claimed.
- The generated site in this folder was built with a placeholder domain for testing and then deleted; **you must build with the real `SITE_URL`**.

## Files created
`data/content.mjs`, `data/species-meta.mjs`, `scripts/postbuild.mjs`, `scripts/qa-check.mjs`, `src/css/content.css`, `src/js/analytics.js`, `docs/01…07`.

## Files modified
`scripts/build-pages.mjs` (rewritten), `src/js/form.js`, `src/js/main.js`, `src/js/header.js` (menu breakpoint 72 rem for the longer nav), `src/css/main.css`, `src/css/components.css` (nav nowrap/breakpoint), `src/css/pages.css` (species H1 size), `vite.config.js` (`base: '/'`), `package.json` (`predev`, `postbuild`, `qa` scripts), `.gitignore` (generated pages and files).

## Files removed / replaced
Old generated pages `packages.html`, `gallery.html`, `animals/*.html` (replaced by clean-URL pages and redirected). Generated outputs `index.html`, `data/pages.json`, `public/robots.txt` are still tracked in git from before; they are now regenerated by the build and listed in `.gitignore` — run `git rm --cached index.html data/pages.json public/robots.txt` if you want them untracked.

## Priority next steps
1. Supply the domain, form endpoint and the items in doc 05; deploy with `SITE_URL`.
2. Connect Search Console, Bing, GA4, Business Profile (doc 06); run Rich Results Test on live URLs.
3. Replace low-resolution species photos and confirm photo rights.
4. Collect real testimonials; publish deposit/cancellation terms; consider publishing trophy fees.
5. Follow the content roadmap (doc 04).
