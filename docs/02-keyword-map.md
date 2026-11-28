# 2. Keyword research & keyword → URL map

## Method and honest limits
No paid SEO database (Semrush, Ahrefs, Google Keyword Planner) was available in this session, so **no search-volume or keyword-difficulty numbers are given — none were invented.** What was done: live SERP review of the core commercial queries (see `03-competitor-analysis.md`) to establish intent, result types and who ranks; mapping each target phrase to exactly one URL to prevent cannibalisation.

**To finish the research (owner/agency task, ~2 hours):** put the "Primary term" column into Google Keyword Planner (free with an Ads account) with locations United States, Germany, United Kingdom, France, Netherlands; export volumes; then re-order the roadmap by volume. Add Search Console queries after ~8 weeks live.

## SERP observations (standard web search, 2026)
- Commercial queries ("plains game hunting safari South Africa packages prices") are dominated by **marketplaces/aggregators** (BookYourHunt, Guidefitter, Huntinfool, Game Hunting Safaris, Hunt Nation) and booking agents, with a few outfitter sites and cost-guide articles. Result type: package/price listings and "how much does it cost" guides.
- Namibia queries show the same aggregators plus outfitter sites; informational snippets cover licensing, season and calibre.
- "Rustenburg hunting" returns a mix of outfitter listings and general safari lodges — a small, local, winnable cluster.
- Intent split: *informational* (cost, regulations, what to pack), *commercial investigation* (best outfitter, packages), *transactional* (quote/book), *local* (Rustenburg/North West).

## Mapping (one primary URL per intent)
| Intent / primary term | URL | Supporting terms (same URL) |
|---|---|---|
| Brand + core offer: "hunting safaris South Africa & Namibia" | `/` | Ripley Safaris, hunting outfitter Rustenburg |
| South African hunting safaris / hunting safaris in South Africa | `/hunting-safaris-south-africa/` | North West hunting safaris, guided hunting safaris, professional hunting outfitter South Africa |
| Plains game hunting South Africa / what is plains game / fair chase | `/plains-game-hunting-south-africa/` | plains game hunting packages (links to packages), beginners |
| Namibia hunting safaris / combine South Africa and Namibia | `/hunting-safaris-namibia/` | southern African hunting safari, cross-border hunting |
| South African hunting packages / hunting safari packages | `/south-african-hunting-packages/` | 6/8/10 day hunting packages, daily rates |
| Hunting safari cost / African hunting safari prices | `/hunting-safari-cost/` | trophy fees vs daily rates, budget |
| Hunting lodge Rustenburg / lodge accommodation | `/hunting-lodge-rustenburg/` | hunting safari Rustenburg, Paul Kruger museum |
| Question queries (firearm import, trophy export, best time…) | `/hunting-safari-faq/` | 20 answer-first questions |
| Trip planning / what to pack / travel to South Africa hunting | `/travel-planning/` | packing list, firearm permit, trophies |
| Ethical/fair chase hunting | `/ethical-hunting-and-conservation/` | conservation |
| Brand/entity (about, heritage) | `/about-ripley-safaris/` | Boekenhoutfontein, Paul Kruger farm |
| Enquiry | `/contact/` | request a quote |
| Species queries | `/species/<name>-hunting-south-africa/` (Oryx: `/species/oryx-gemsbok-hunting-namibia/`) | e.g. "kudu hunting South Africa", scientific & alternative names |

### Species keyword stems (use the species page title; no other page targets these)
Blesbok (blesbuck, bontebok) · Blue wildebeest · Cape buffalo · Burchell's/plains zebra · Cape eland · Chacma baboon · Duiker · Giraffe · Greater kudu · Impala (black-faced impala as a FAQ) · Nyala · Oryx/gemsbok (Namibia) · Red hartebeest · Red lechwe · Roan · Sable · Springbok (springbuck) · Steenbok · Warthog · Waterbuck. Each page carries the scientific name and alternative spellings in the facts panel and body copy.

## Cannibalisation rules applied
- `/packages/` and `/south-african-hunting-packages/` would have competed; the old URL redirects (301) to the new one.
- Home page targets the brand and the broad offer only; it links to the specific pages rather than repeating their keywords.
- FAQ answers are short (answer-first) and link out to the full page rather than duplicating it.
- Species pages do not use "packages" or "cost" as headline terms.
