# 1. Repository audit & architecture decision

Repository: `ChesterSokele/ripleys-hunting` (local copy was at remote HEAD `7542960`, clean working tree, before changes).

## What was found
**Stack:** a custom Node page generator (`scripts/build-pages.mjs`) + Vite multi-page build, plain HTML/CSS/vanilla JS, GSAP for motion, Lucide icons inlined at build time, self-hosted fonts, an AVIF/WebP/JPEG image pipeline (`scripts/optimize-media.mjs`, ~776 optimised files) and a re-encoded hero video. No framework runtime, no server, no database.

### Strengths (kept)
- Excellent baseline performance (owner's README records Lighthouse 97–100 mobile on every page type); responsive `<picture>` with explicit dimensions; lazy/deferred imagery; self-hosted fonts.
- Strong, distinctive brand identity (dark/light themes, rifle-scope cursor, premium typography). Accessibility groundwork: skip link, focus states, labelled form, reduced-motion support.
- Static output = fast, crawlable HTML for every page (content is in the HTML, not rendered client-side).

### Weaknesses found (SEO / technical)
| Area | Finding | Resolution |
|---|---|---|
| URLs | `index.html`, `packages.html`, `animals/blesbuck.html` — not keyword-descriptive, not clean | Clean folder URLs; legacy URLs 301-redirected (`public/_redirects`, `public/.htaccess`) |
| Canonical / sitemap | Only generated if `SITE_URL` set; no hreflang, no robots meta, no `max-image-preview` | Canonical, hreflang (en + x-default), robots meta, sitemap, `llms.txt` generated when `SITE_URL` is set; loud build warning when it is not |
| Structured data | One `LocalBusiness` blob; packages as `Product`; species only `BreadcrumbList` | One consistent `@graph` per page (LocalBusiness, WebSite, WebPage/subtype, BreadcrumbList, Service+Offer, FAQPage on the FAQ page) |
| Content | Only 3 pages + 20 thin species pages; no destination, cost, FAQ, travel, lodge, ethics, contact page; About/Contact were home-page anchors only | 14 new indexable pages + enriched species pages |
| Species | Trophy-fee fields exist in data but were removed from pages by owner (respected); no taxonomy, habitat, availability, packages, FAQ, related links; spelling "Blesbuck/Springbuck" | Added scientific name, alt names, habitat, availability statement, package links, FAQ, related species; "Blesbok/Springbok" spelling in URLs and titles |
| Enquiry form | Missing target species and consent; `mailto:` fallback only (not a captured submission) | Added target species, consent, time-trap + honeypot, query-string prefill (`?species=`, `?package=`), conversion events. **A form-service endpoint is still strongly recommended** (see deployment doc) |
| Conversion | CTA only to `#contact`; no per-page WhatsApp text; no mobile quick-contact | Sticky mobile bar (WhatsApp / Call / Get a quote), WhatsApp links with pre-filled text, tracking attributes on every contact link |
| Gallery | Video paths were relative (would break under nested URLs) | Root-absolute |
| 404 / headers | No 404 page, no caching/compression rules | `404.html` (noindex), `.htaccess` for Apache with caching, compression, HTTPS redirect |
| Analytics | None | Opt-in GA4 (env var, Consent Mode default-denied, consent notice), click/lead events pushed to `dataLayer` |

### Content gaps / missing landing pages
Destination pages (South Africa, Namibia), plains-game guide, cost guide, FAQ/answer library, travel planning, lodge/local page, ethics page, About and Contact as real pages, species directory. All now built.

### Still open (cannot be fixed in code)
Ten species have only ~363 px photographs; several gallery filenames suggest third-party photography (see `05-owner-confirmations.md`); no social profiles supplied; no reviews/testimonials supplied; no domain supplied.

## Framework decision: **keep the existing framework** (no migration)
| Option | Verdict |
|---|---|
| **Keep custom generator + Vite** | **Chosen.** Already outputs fully static, server-free HTML with ~0 client JS on content pages, scores 97–100 on Lighthouse, and the owner's brand/motion layer is built on it. Everything required (clean URLs, schema, sitemap, redirects, i18n structure) is achievable with a few hundred lines in the generator. |
| Astro | Would be a good fit for a content site, but the benefit over the current generator is mostly developer ergonomics (components, content collections). Migration would put the custom CSS/motion, image pipeline and URL/redirect behaviour at risk for no search-visible gain. Revisit if the site grows past ~100 pages or several editors need to publish. |
| Next.js | Application framework: adds a Node runtime/hosting complexity and client JS the site does not need. Not justified for a brochure/lead-generation site. |

**Constraint introduced:** the site must be served from the root of a domain (links and assets are root-absolute, `base: '/'`). The previous relative-URL setup that allowed sub-folder hosting no longer applies.

## Architecture after changes
- `data/site.mjs` (owner facts), `data/species.raw.json` (original species copy), **new** `data/species-meta.mjs` (taxonomy, habitat, availability class, package mapping, FAQ per species) and **new** `data/content.mjs` (landing-page copy + 20-question FAQ library).
- `scripts/build-pages.mjs` generates all HTML + `sitemap.xml`, `robots.txt`, `llms.txt`, `_redirects`, `.htaccess` (all generated files are git-ignored; they are rebuilt by `npm run build`).
- `scripts/qa-check.mjs` (`npm run qa`) verifies the built site.
- i18n readiness: every page is produced from a content object keyed by path; adding German means adding a `de` content set, an `/de/` path prefix and `hreflang` pairs in `page()` — the `<link rel="alternate" hreflang>` hook is already in place (English + `x-default`). Do **not** auto-translate; commission professional translation of the money pages first.
