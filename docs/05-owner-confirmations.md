# 5. Information the business owner must confirm

Nothing below was invented; each item is either phrased cautiously on the site or left out. Please confirm or supply, then tell us to update `data/*.mjs`.

## Business facts
1. **Domain name** (needed for `SITE_URL`; canonical URLs, sitemap and schema URLs depend on it).
2. **Professional hunter(s):** names, licensing/credentials, association memberships (PHASA etc.). None are claimed on the site. Credentials, a PH bio and photo would strengthen trust and E-E-A-T.
3. **Property:** size, whether the hunting area is free-range or fenced, and how fair chase is defined for guests. The site says "fair-chase" and "ethical" per the original copy but gives no acreage or fencing detail.
4. **Species availability:** which of the 20 species actually occur on the Rustenburg property and which are arranged elsewhere. Only **Oryx** is marked Namibia (from the original data). Questions: nyala, sable, roan, red lechwe, giraffe, Cape buffalo, springbok, "duiker" (which duiker?), black wildebeest (appears in gallery). Wording on pages is "availability confirmed at quote".
5. **Cape buffalo / dangerous game:** original data lists it as South Africa · Dangerous game, price on request, yet the business positions itself as plains-game. Confirm you offer it.
6. **Trophy fees:** you removed them from the species pages; they are not published anywhere. Tell us if you want a fee schedule (a major conversion driver for competitors).
7. **Packages:** "1× Wildebeest" in Beginners vs "Blue Wildebeest" elsewhere; confirm species. Confirm what "Day fee for the day of arrival and first night" means in practice; deposits, payment methods (card/EFT/cash), cancellation terms, validity of prices (year), and whether prices are per hunter.
8. **Namibia:** how the cross-border hunt works (partner outfitter? region?), what you charge, who is the PH. The site only says "arranged on request" and lists pricing as not published. Do not let the site say more until confirmed.
9. **Season/time of year:** the pages give general guidance (roughly May–September) — confirm your preferred hunting season.
10. **Airport:** which airport do you collect from (OR Tambo?) and drive time.
11. **Conservation claims:** the original copy says clients "contribute to conservation". Provide specifics (e.g. game management, anti-poaching, community work) or we will keep the claim minimal as it is now.
12. **History:** Paul Kruger ownership "in the 1800s" and the museum are from your copy. Provide dates and a source (museum documentation) for a future history article.
13. **Social profiles** (Facebook/Instagram/YouTube) — none supplied, none added to `sameAs` schema.
14. **Reviews/testimonials** — none supplied, none shown, no rating schema.
15. **Opening hours / licences / insurance** — none claimed.
16. **Fishing, videography, bow hunting** — listed as enquiry-only in the original; confirm.

## Photography and rights
- **Ten species** (baboon, duiker, oryx, red hartebeest, red lechwe, roan, sable, springbok, steenbok, warthog) only have ~363 px photos. Supply 2000 px+ originals.
- Some gallery files are named `kedar-lodge-boma-braai-rustenburg-2019-3` and `night-view-kedar-heritage-lodge-by-warwick` — this suggests third-party or partner-property photography. **Confirm you own/have licence for every image, and that "Kedar Heritage Lodge" relates to your property** — if they are another business's photographs they should be removed.
- Alt texts for the species photos taken from the original site are descriptive only where the owner/designer wrote them; replace with accurate descriptions as better photos arrive.

## Legal / compliance
- Privacy page (`/privacy/`) is a plain-language draft — have it reviewed (POPIA for South Africa; GDPR/UK GDPR matter for German/UK/French/Dutch visitors).
- Analytics consent notice is included (GA4 is off until the visitor accepts).
- Firearm-import and trophy-export statements are general and link to authorities; check them against current SAPS/CITES/US FWS rules before launch and annually.
- Trophy hunting is restricted or controversial in some markets (e.g. airline and import bans) — consider a short "know your import rules" note per market once verified.

## Technical decisions needed
- A **form endpoint** (Formspree, Basin, Getform or similar) so enquiries are captured rather than relying on the visitor's email client; set `VITE_FORM_ENDPOINT`.
- Hosting: the build supplies `.htaccess` (Apache — typical of cPanel/Hostinger shared hosting) and `_redirects` (Netlify/Cloudflare Pages). Tell us the host so the matching redirect file can be verified.
