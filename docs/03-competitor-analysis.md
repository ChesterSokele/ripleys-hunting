# 3. Competitor & SERP gap analysis

**Scope and limits.** Desk research from live search results only (three SERP reviews: plains-game packages/prices South Africa; Namibia plains-game packages; hunting safari Rustenburg). No backlink or ranking-keyword data was available (needs Ahrefs/Semrush), so those columns of the brief are **not covered** — no figures are invented. Nothing was copied from competitors.

## Who occupies the results
| Type | Examples seen | What they win with |
|---|---|---|
| Marketplaces / aggregators | BookYourHunt, Guidefitter, Huntinfool, Hunt Nation, Game Hunting Safaris | Hundreds of package listings with price, days, species and reviews; strong domain authority |
| Booking agents / consultants | Outdoors International, Shakari Connection, World Wide Trophy Adventures | "How much does an African safari cost" explainers and price sheets |
| Local outfitters | Rustenburg/North West outfitters listed on marketplaces (e.g. Bushwack Hunting Safaris) | Local listing + marketplace reviews |
| General safari lodges | Rustenburg-area lodges (Mziki, Rustenzicht, Kaya Inkuni) | Accommodation keywords, not hunting-specific |

## Observed patterns
- Price transparency is the main click driver: SERP snippets quote ranges such as "$350–$650 per day" and "packages from ~$4,000–$5,800". Ripley's published prices (US$5,000 / 7,000 / 11,000; daily rates US$350–450) sit inside the market range — **publishing them clearly is a competitive advantage** and is now on three pages.
- Many listings are thin (a title, days, a price) and sometimes mislabel the location ("Rustenburg" listings that are actually Limpopo).
- Typical "extras" lists mention taxidermy, permits, gun hire, insurance, gratuities and cancellation terms — buyers look for them.
- Namibia pages emphasise season, licensing and calibre; hunters compare outfitters on trophy-fee lists.
- Cancellation/deposit terms are commonly shown; Ripley currently publishes none (owner decision).

## Gaps Ripley can exploit → what was implemented
| Opportunity | Implementation |
|---|---|
| Own-site depth vs thin marketplace listings | Species guides with taxonomy, habitat, difficulty, availability, package links, FAQs |
| Cost transparency | `/hunting-safari-cost/` with exact published prices, daily-rate vs trophy-fee explanation, worked illustration, comparison checklist |
| Accurate location (Rustenburg is a real, specific base) | Lodge & location page, LocalBusiness schema, NAP consistency |
| Heritage differentiator (Paul Kruger museum) | About page and lodge page (owner-supplied facts only) |
| Answer-engine coverage | 20 answer-first FAQs, `FAQPage` markup, `llms.txt` |
| Beginner market | Beginners Safari highlighted; plains-game guide |
| Combined South Africa + Namibia | Dedicated honest Namibia page (cross-border on request) |

## Not yet possible / next steps
1. Genuine reviews and testimonials (marketplace profiles lead on these) — collect verbatim, with permission, and add with `Review` markup only when real.
2. Publish deposit/cancellation terms once the owner decides (a frequent buyer question).
3. Create/claim listings on the marketplaces above (and associations) — earned links and referral traffic.
4. Run a proper backlink and keyword-ranking comparison with a paid tool and update this file.
