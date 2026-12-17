// Ripley Safaris — long-form page content.
// RULES FOLLOWED: only owner-supplied facts (data/site.mjs) + well-established general information. No invented
// trophy fees, seasons, property size, credentials, partners, Namibian locations, ratings or statistics.
// Internal links are root-absolute. Statements marked in docs/05-owner-confirmations.md must be verified by the owner.

const EXT = {
  saps: '<a href="https://www.saps.gov.za/" rel="noopener" target="_blank">South African Police Service (SAPS)</a>',
  cites: '<a href="https://cites.org/" rel="noopener" target="_blank">CITES</a>',
  dffe: '<a href="https://www.dffe.gov.za/" rel="noopener" target="_blank">Department of Forestry, Fisheries and the Environment (DFFE)</a>',
  fws: '<a href="https://www.fws.gov/" rel="noopener" target="_blank">US Fish &amp; Wildlife Service</a>',
  iucn: '<a href="https://www.iucnredlist.org/" rel="noopener" target="_blank">IUCN Red List</a>',
  meft: '<a href="https://www.meft.gov.na/" rel="noopener" target="_blank">Namibia’s Ministry of Environment, Forestry and Tourism</a>',
};
export { EXT };

// ---------- 20-question answer library (used on /hunting-safari-faq/ and reused on topic pages) ----------
export const faqs = [
  ['Where can I go hunting in South Africa?',
   'Hunting takes place on private game farms and reserves in several South African provinces. Ripley Safaris hunts from Farm a Boekenhoutfontein on the R565 near Rustenburg, in the North West province.',
   '<p>Plains game hunting is concentrated on private land, where the landowner or outfitter controls access, and each province applies its own hunting regulations. Ripley Safaris is based on a privately run reserve near Rustenburg — roughly the bushveld north-west of Johannesburg — and offers guided hunts there. Read more on our <a href="/hunting-safaris-south-africa/">South Africa hunting safaris</a> page, or see the <a href="/hunting-lodge-rustenburg/">lodge and location</a>.</p>'],
  ['How much does a South African hunting safari cost?',
   'Ripley Safaris’ fixed-price packages are US$5,000 (6 days), US$7,000 (8 days) and US$11,000 (10 days); custom safaris are charged at daily rates from US$350 to US$450 per day.',
   '<p>The package price covers the listed animals, airport transfers, a dedicated professional hunter, accommodation and meals. It does not cover everything: internal flights, shipping and taxidermy, rifle hire and ammunition, VAT, the trophy handling fee and further items are extra. Our <a href="/hunting-safari-cost/">hunting safari cost guide</a> lists every inclusion and exclusion, and the <a href="/south-african-hunting-packages/">packages page</a> compares the three safaris. Final quotes are confirmed in writing.</p>'],
  ['What animals can I hunt in South Africa?',
   'Ripley Safaris lists 20 species, from impala, blesbok and warthog to kudu, nyala, sable and, for experienced hunters, Cape buffalo; availability is confirmed at quote stage.',
   '<p>See the full <a href="/species/">species directory</a> for each animal, its difficulty rating and which package includes it. Oryx (gemsbok) is listed as a cross-border species hunted in Namibia on request. Species and numbers available vary with the season and the property, so always ask for confirmation before you book.</p>'],
  ['What is plains game hunting?',
   'Plains game hunting means hunting the non-dangerous antelope and other grazing and browsing species of Africa’s savannas and bushveld, such as impala, kudu, wildebeest and zebra.',
   '<p>It is distinct from dangerous-game hunting (for example Cape buffalo), which uses heavier rifles and different safety practices. Plains game is the usual choice for first-time safari hunters. See our <a href="/plains-game-hunting-south-africa/">plains game hunting guide</a>.</p>'],
  ['What is ethical hunting?',
   'Ethical hunting means respecting the animal: selecting a mature, suitable trophy and taking a clean, responsible shot.',
   '<p>Ripley Safaris offers ethical hunting guided by a professional hunter. Wounded animals are treated as hunted and counted against the package, which keeps the emphasis on a clean, responsible shot. See <a href="/ethical-hunting-and-conservation/">ethical hunting and conservation</a>.</p>'],
  ['What does a hunting safari package include?',
   'Each package includes the listed animals plus airport pick-up and drop-off, hunting licence fees, a dedicated professional hunter, a hunting vehicle, lodge accommodation, all land transfers on safari, meals, drinks, wifi and laundry.',
   '<p>Staff such as chefs, trackers and skinners, and a tour of the Paul Kruger Museum on the reserve, are also included. Excluded items include flights, shipping and taxidermy, rifle hire and ammunition, VAT and the trophy handling fee. The complete lists are on the <a href="/hunting-safari-cost/">cost guide</a>.</p>'],
  ['Where is Ripley Safaris located?',
   'Ripley Safaris is based at Farm a Boekenhoutfontein, R565, Rustenburg, North West 0309, South Africa.',
   '<p>You can call <a href="tel:+27718584498">+27 71 858 4498</a>, message us on WhatsApp or email <a href="mailto:ripleysafaris@gmail.com">ripleysafaris@gmail.com</a>. Details and map link: <a href="/contact/">Contact</a>.</p>'],
  ['Does Ripley Safaris provide accommodation?',
   'Yes. Guests stay in thatch and stone-built lodging on the reserve, with suites that have private bathrooms, a boma for evening meals and a lounge.',
   '<p>Meals, drinks, wifi and laundry are part of the package price. See photographs and more detail on the <a href="/hunting-lodge-rustenburg/">hunting lodge near Rustenburg</a> page.</p>'],
  ['Are professional hunters included?',
   'Yes. Every booking is matched with a dedicated professional hunter, and the package price includes their guiding.',
   '<p>Daily rates differ by hunter-to-guide ratio: US$450 per day for one hunter with one professional hunter, or US$400 per hunter per day for two hunters sharing one professional hunter.</p>'],
  ['Can I combine hunting in South Africa and Namibia?',
   'Yes, on request. Ripley Safaris arranges cross-border hunting safaris into Namibia alongside a South African hunt.',
   '<p>The Namibian portion is arranged individually and confirmed in your quote. Species such as oryx (gemsbok) are listed for the cross-border option. See <a href="/hunting-safaris-namibia/">hunting safaris in Namibia</a> for how it works and what needs confirming.</p>'],
  ['What is the best time to visit South Africa for a hunting safari?',
   'Many international hunters choose the cooler, drier months — broadly May to September — when vegetation is thinner and animals gather around water, though hunts can be arranged at other times.',
   '<p>This is general guidance rather than a fixed season; ask us about availability for your dates. Prices on the website do not change by month unless stated in your quote. See <a href="/travel-planning/">travel planning</a>.</p>'],
  ['How do international hunters travel to South Africa?',
   'Most fly into a major South African airport — usually OR Tambo International near Johannesburg — and are collected by Ripley Safaris, because airport pick-up and drop-off are included.',
   '<p>You will need a valid passport and the correct entry documents for your nationality; check visa requirements with the South African authorities. Internal and international flights are not included in the package. See <a href="/travel-planning/">travel planning</a> for a step-by-step checklist.</p>'],
  ['What are the firearm import requirements?',
   'Visiting hunters who bring their own rifle need a temporary firearm import permit from the South African Police Service, obtained in advance with the relevant documents; the alternative is to hire a rifle.',
   `<p>Rules, forms and ammunition limits are set by the ${EXT.saps} and your airline, and they can change, so confirm them well before departure. Ripley Safaris offers rifle hire and ammunition (charged separately) for hunters who prefer not to travel with a firearm.</p>`],
  ['What are the trophy export requirements?',
   'Trophies leaving South Africa need export documentation, and your home country may require its own import permits and health or wildlife paperwork.',
   `<p>Wildlife trade between countries can be controlled under ${EXT.cites}, and imports are regulated by your national authority — for example the ${EXT.fws} for hunters returning to the United States. Shipping and taxidermy are not included in the package price; plan the trophy-handling route before you travel.</p>`],
  ['Can beginners book a hunting safari?',
   'Yes. The 6-day Beginners Safari (US$5,000) is designed as a gentle introduction to hunting, and you can bring a friend or loved one.',
   '<p>It lists one impala, one blesbok, one warthog and one wildebeest. Your professional hunter guides every step, including shot placement. See the <a href="/south-african-hunting-packages/#beginners-safari">Beginners Safari</a>.</p>'],
  ['Can I arrange a custom hunting itinerary?',
   'Yes. If the fixed packages do not suit you, a custom safari is charged by the day and built around the species you want most.',
   '<p>Tell us your target species, dates and group size on the <a href="/contact/">enquiry form</a>. Fishing, videography and bow-hunting enquiries are also welcome, subject to confirmation of availability.</p>'],
  ['What should I budget for a hunting safari?',
   'Budget for the package or daily rate, trophy fees (if on a custom safari), flights, shipping and taxidermy, rifle hire and ammunition, VAT, the trophy handling fee, extra drinks and gratuities.',
   '<p>Our <a href="/hunting-safari-cost/">cost guide</a> sets out each category. Ask for a written quote that lists every item so there are no surprises.</p>'],
  ['What is the difference between daily rates and trophy fees?',
   'The daily rate pays for your time on the reserve — professional hunter, lodging, meals and vehicle — while a trophy fee is a separate charge for each animal taken.',
   '<p>Fixed packages bundle the listed animals into one price. On a custom safari you pay the daily rate plus a trophy fee for each animal. Trophy fees are quoted per species on request. Any animal wounded and found or lost is considered hunted and the full fee applies.</p>'],
  ['Can non-hunting family members accompany hunters?',
   'Yes. Non-hunters (observers) are welcome at US$350 per day.',
   '<p>Observers share the lodge, meals and surroundings, including the Paul Kruger Museum on the reserve. Tell us about your group when you <a href="/contact/">enquire</a>.</p>'],
  ['How do I request a hunting safari quotation?',
   'Send an enquiry through the form on our contact page, message +27 71 858 4498 on WhatsApp, or email ripleysafaris@gmail.com with your dates, group size and target species.',
   '<p>We reply with a tailored quote. <a href="/contact/">Request a quote</a> or <a href="https://wa.me/27718584498?text=Hello%20Ripley%20Safaris%2C%20I%27d%20like%20a%20hunting%20safari%20quote.">open WhatsApp</a>.</p>'],
];

// ---------- landing pages ----------
// Each page: path, title, description, h1, kicker, lede, hero {id, alt, pos}, schemaType, sections:[{id?,alt?,kicker,h2,html}], cta {title,text}
export const pages = {
  southAfrica: {
    path: '/hunting-safaris-south-africa/', nav: 'South Africa',
    title: 'Hunting Safaris in South Africa | Ripley Safaris, Rustenburg',
    description: 'Guided hunting safaris in South Africa’s North West province: plains game, a dedicated professional hunter and lodge accommodation near Rustenburg.',
    kicker: 'South Africa · North West', h1: 'Hunting safaris in <em>South Africa</em>',
    lede: 'Guided plains game hunting on a privately run reserve at Boekenhoutfontein, near Rustenburg.',
    hero: { id: 'image00245', alt: 'Blesbok on the plains of the reserve', pos: '40% 60%' }, schema: 'Service',
    sections: [
      { kicker: 'The experience', h2: 'What a Ripley Safaris hunt <em>looks like</em>', html: `
        <p>Ripley Safaris is based at Farm a Boekenhoutfontein, on the R565 near Rustenburg in South Africa’s North West province. Every booking is matched with a dedicated professional hunter who guides you through the day — locating game, selecting a trophy animal, and placing a clean, ethical shot.</p>
        <p>The main focus is <a href="/plains-game-hunting-south-africa/">plains game hunting</a>. Guests stay on the reserve in thatch and stone-built lodging, eat in the boma and tour the Paul Kruger Museum on the property. Airport pick-up and drop-off, a well-equipped hunting vehicle, trackers and skinners are included.</p>` },
      { kicker: 'Choose your hunt', h2: 'Packages and <em>custom safaris</em>', html: `
        <p>Three fixed-price <a href="/south-african-hunting-packages/">South Africa hunting packages</a> — a 6-day <a href="/south-african-hunting-packages/#beginners-safari">Beginners Safari</a> (US$5,000), an 8-day <a href="/south-african-hunting-packages/#deluxe-safari">Deluxe Safari</a> (US$7,000) and a 10-day <a href="/south-african-hunting-packages/#premium-safari">Premium Safari</a> (US$11,000) — cover the most popular combinations. If you want a particular species mix or length of stay, a custom safari is charged at daily rates. The <a href="/hunting-safari-cost/">cost guide</a> explains what is and is not included.</p>` },
      { kicker: 'Species', h2: 'Twenty <em>species</em> to choose from', html: `
        <p>The reserve’s listed species range from impala, blesbok and warthog to greater kudu, nyala and sable, with Cape buffalo available to experienced hunters on request. Each species has its own guide with a difficulty rating, habitat notes and the package that includes it — start at the <a href="/species/">species directory</a>. Availability of individual species and numbers is confirmed when you request a quote.</p>` },
      { kicker: 'Where we are', h2: 'Rustenburg, North West <em>province</em>', html: `
        <p>Rustenburg is a city in the North West province, within driving distance of Johannesburg’s international airport. Our address is Farm a Boekenhoutfontein, R565, Rustenburg 0309. See the <a href="/hunting-lodge-rustenburg/">lodge and location page</a> for accommodation, and <a href="/travel-planning/">travel planning</a> for getting here.</p>` },
      { kicker: 'Beyond South Africa', h2: 'Add <em>Namibia</em>', html: `<p>Hunters who want another country on their trophy list can ask about a cross-border safari. Namibia hunts are arranged on request — see <a href="/hunting-safaris-namibia/">hunting safaris in Namibia</a>.</p>` },
    ],
    faqIds: [0, 1, 2, 5],
    cta: { title: 'Plan your South African <em>safari</em>', text: 'Tell us your dates and the species you want most and we will send a tailored quote.' },
  },

  plainsGame: {
    path: '/plains-game-hunting-south-africa/', nav: null,
    title: 'Plains Game Hunting in South Africa | Ripley Safaris',
    description: 'What plains game hunting is, which species you can hunt, how a guided hunt works and how to prepare — a practical guide from Ripley Safaris near Rustenburg.',
    kicker: 'Guide', h1: 'Plains game hunting in <em>South Africa</em>',
    lede: 'A practical introduction to hunting Africa’s non-dangerous antelope and plains species — and how a professionally guided hunt works.',
    hero: { id: 'image00240', alt: 'Blue wildebeest bull standing in dry golden grass', pos: '45% 50%' }, schema: 'Article',
    sections: [
      { kicker: 'Definition', h2: 'What is plains <em>game?</em>', html: `
        <p>“Plains game” is the hunting term for the non-dangerous antelope and other grazing and browsing animals of Africa’s savannas and bushveld — species such as impala, blesbok, kudu, wildebeest and zebra. It is contrasted with <em>dangerous game</em> such as Cape buffalo. Plains game is the most common choice for first-time safari hunters because it is hunted with ordinary hunting rifles and offers a wide variety of trophies.</p>` },
      { kicker: 'How it works', h2: 'A day with your <em>professional hunter</em>', html: `
        <p>Your professional hunter drives or walks you through the reserve, glasses herds and chooses the animal worth taking. On Ripley Safaris hunts the emphasis is on <a href="/ethical-hunting-and-conservation/">ethical hunting</a> and a clean shot; our hunters walk you through shot placement before you ever raise the rifle. After the hunt, trackers and skinners look after the animal.</p>
        <ol class="tips" role="list"><li><span>Arrive, settle in and review species, shot placement and safety.</span></li><li><span>Zero or check your rifle if you are using your own or a hire rifle.</span></li><li><span>Hunt with your professional hunter — stalk, glass and select an animal.</span></li><li><span>Trophy care, evening meal in the boma and a plan for the next day.</span></li></ol>` },
      { kicker: 'Species', h2: 'Popular plains game <em>species</em>', html: `
        <p>Beginners often start with <a href="/species/impala-hunting-south-africa/">impala</a>, <a href="/species/blesbok-hunting-south-africa/">blesbok</a> and <a href="/species/warthog-hunting-south-africa/">warthog</a>. More experienced hunters look to <a href="/species/greater-kudu-hunting-south-africa/">greater kudu</a>, <a href="/species/nyala-hunting-south-africa/">nyala</a> and <a href="/species/sable-antelope-hunting-south-africa/">sable</a>. Browse them all in the <a href="/species/">species directory</a>, each with a difficulty rating from our professional hunters.</p>` },
      { kicker: 'Preparation', h2: 'Rifle, <em>practice</em> and paperwork', html: `
        <p>Shooting practice from field positions (sitting, kneeling, with sticks) is the best preparation. Hunters can bring their own rifle — which requires a temporary import permit — or hire one; see the <a href="/travel-planning/">travel planning</a> guide for the checklist and the <a href="/hunting-safari-faq/">FAQ</a> for firearm and trophy-export basics.</p>` },
    ],
    faqIds: [3, 4, 14],
    cta: { title: 'Ready for your first <em>plains game</em> hunt?', text: 'The 6-day Beginners Safari is a gentle introduction — ask us whether it suits you.' },
  },

  namibia: {
    path: '/hunting-safaris-namibia/', nav: 'Namibia',
    title: 'Hunting Safaris in Namibia | Cross-Border Hunts | Ripley Safaris',
    description: 'Combine a South African hunt with Namibia. Ripley Safaris arranges cross-border Namibia hunting safaris on request — how it works and what is confirmed individually.',
    kicker: 'Namibia · Cross-border on request', h1: 'Hunting safaris in <em>Namibia</em>',
    lede: 'Add a second country to your trophy list: Namibia hunts are arranged on request alongside your South African safari.',
    hero: { id: 'image00259', alt: 'Giraffes above the bushveld canopy beneath misty hills', pos: '50% 60%' }, schema: 'Service',
    sections: [
      { kicker: 'How it works', h2: 'Cross-border hunts, <em>arranged on request</em>', html: `
        <p>Ripley Safaris’ own hunting reserve is at Boekenhoutfontein near Rustenburg, <strong>in South Africa</strong>. Namibia is a secondary destination: for hunters wanting access to a wider range of species and terrain, we arrange cross-border hunting trips into Namibia on request and can combine both countries in a single itinerary.</p>
        <p>Because the Namibian portion is a cross-border arrangement rather than hunting on our Rustenburg property, it is planned and confirmed individually for each client.</p>` },
      { kicker: 'Species', h2: 'Species <em>commonly asked about</em>', html: `
        <p>The oryx (gemsbok) is listed with Ripley Safaris as a cross-border species — see the <a href="/species/oryx-gemsbok-hunting-namibia/">oryx and gemsbok guide</a>. If you want other Namibian species, tell us on the enquiry form; we will confirm what can be arranged.</p>` },
      { kicker: 'To confirm', h2: 'What is confirmed <em>individually</em>', html: `
        <p>Before you commit to a Namibia hunt, ask for written confirmation of:</p>
        <ul class="checks" role="list"><li>The exact hunting area, accommodation and who your professional hunter will be.</li><li>Species available, trophy fees and daily rates for the Namibian portion.</li><li>Dates and travel between South Africa and Namibia, including border and firearm transit rules.</li><li>Hunting permits and licences, trophy export and your home-country import requirements.</li><li>What is and is not included, and how payment is arranged.</li></ul>
        <p>Pricing for Namibia is <strong>not</strong> published on this site and depends on the arrangement we confirm for you.</p>` },
      { kicker: 'Regulations', h2: 'Travel and <em>regulatory notes</em>', html: `
        <p>Namibia has its own hunting licensing, firearm and wildlife-export rules, administered by ${EXT.meft}. Taking a firearm across a border, or moving trophies between countries, involves permits in each country, and your home country’s import rules (for example the ${EXT.fws} in the United States) also apply. Always confirm current requirements with the authorities before you travel.</p>` },
    ],
    faqIds: [9, 12, 13],
    cta: { title: 'Ask about a <em>Namibia</em> hunt', text: 'Tell us the species and dates you have in mind and we will tell you what can be arranged.' },
  },

  packages: {
    path: '/south-african-hunting-packages/', nav: 'Packages',
    title: 'South Africa Hunting Packages from US$5,000 | Ripley Safaris',
    description: 'South Africa hunting packages from US$5,000: 6, 8 and 10 day plains game safaris near Rustenburg, with lodging, meals, professional hunter and airport transfers.',
    kicker: 'Hunting packages', h1: 'South Africa hunting <em>packages</em>',
    lede: 'Fixed-price plains game safaris near Rustenburg: 6 days for US$5,000, 8 days for US$7,000 or 10 days for US$11,000. Custom itineraries are available too.',
    hero: { id: 'image00244', alt: 'Waterbuck bull standing in green grassland', pos: '75% 55%' }, schema: 'CollectionPage',
    // rendered by build-pages.mjs (package cards, rates, inclusions) — extra text below
    faqIds: [1, 5, 14, 17],
    // Questions shown only on this page, after the shared ones above
    extraFaqs: [
      ['Are trophy fees included in the hunting packages?',
       'The package price covers the animals listed for that package. Other animals are not part of the listed price.',
       '<p>Ask for a written quote if you want to add a species or change the mix. On custom safaris, trophy fees are quoted separately for each animal, and VAT and the trophy handling fee are extra.</p>'],
      ['Are flights included in South Africa hunting packages?',
       'No. Internal and international flights are not included, but airport pick-up and drop-off are.',
       '<p>Shipping, taxidermy, rifle hire and ammunition are also charged separately. See <a href="/travel-planning/">travel planning</a> before you book flights.</p>'],
    ],
    cta: { title: 'Ready to book your <em>safari?</em>', text: 'Get in touch and we will help you choose the right package or build a custom trophy list.' },
  },

  lodge: {
    path: '/hunting-lodge-rustenburg/', nav: null,
    title: 'Hunting Lodge near Rustenburg, North West | Ripley Safaris',
    description: 'Stay in thatch and stone-built lodging on a historic reserve near Rustenburg: suites with private bathrooms, boma dinners and the Paul Kruger Museum.',
    kicker: 'The lodge', h1: 'Hunting lodge near <em>Rustenburg</em>',
    lede: 'Thatch and stone-built lodging, a traditional boma and a reserve with more than a century of history around it.',
    hero: { id: 'lodge-night-entrance', alt: 'The lodge entrance glowing at night among the trees', pos: '50% 50%' }, schema: 'LodgingBusiness',
    sections: [
      { kicker: 'Stay', h2: 'Lodging on <em>the reserve</em>', html: `
        <p>Guests stay in thatch and stone-built lodging on the privately run reserve at Farm a Boekenhoutfontein, on the R565 near Rustenburg. Suites have private bathrooms, and the boma and lounge are the places for evening stories and meals after a day afield.</p>
        <p>All meals, drinks, wifi and laundry are included in the package price, along with welcoming lodge staff and chefs. Additional meals and alcoholic beverages beyond the package are charged separately.</p>` },
      { kicker: 'History', h2: 'The Paul Kruger <em>Museum</em>', html: `
        <p>The reserve is a historic property once owned by former South African President Paul Kruger in the 1800s. A museum on the reserve houses artefacts connected to his legacy, and every guest receives a tour. Read more on the <a href="/about-ripley-safaris/">about page</a>.</p>` },
      { kicker: 'Location', h2: 'Finding us <em>near Rustenburg</em>', html: `
        <p>Farm a Boekenhoutfontein, R565, Rustenburg, North West 0309, South Africa. <a href="https://www.google.com/maps/search/?api=1&amp;query=Farm%20a%20Boekenhoutfontein%2C%20R565%2C%20Rustenburg%2C%20North%20West%200309%2C%20South%20Africa" rel="noopener" target="_blank">Open in Google Maps</a>. Airport pick-up and drop-off are included in every package; see <a href="/travel-planning/">travel planning</a>.</p>` },
      { kicker: 'Non-hunters', h2: 'Bring family or <em>friends</em>', html: `<p>Non-hunting guests are welcome as observers at US$350 per day. They share the lodge, meals and the museum tour. The Beginners and Premium packages are designed so you can bring a friend or loved one.</p>` },
    ],
    gallery: ['lodge-bedroom', 'lodge-boma-lounge', 'river-suite', 'infinity-pool'],
    faqIds: [6, 7, 18],
    cta: { title: 'Stay with <em>us</em>', text: 'Ask about dates, group size and the lodge when you request your quote.' },
  },

  cost: {
    path: '/hunting-safari-cost/', nav: null,
    title: 'Hunting Safari Cost in South Africa | Ripley Safaris',
    description: 'What an African hunting safari costs: package prices, daily rates vs trophy fees, what is included and what to budget for flights, shipping, taxidermy and permits.',
    kicker: 'Cost guide', h1: 'How much does a hunting safari <em>cost?</em>',
    lede: 'A clear breakdown of Ripley Safaris’ package prices, daily rates and the extra costs international hunters should plan for.',
    hero: { id: 'image00246', alt: 'Cape eland among bush and trees', pos: '40% 50%' }, schema: 'Article',
    faqIds: [1, 16, 17],
    cta: { title: 'Get a written <em>quote</em>', text: 'Tell us your dates, group size and target species and we will itemise everything.' },
  },

  faq: {
    path: '/hunting-safari-faq/', nav: null,
    title: 'Hunting Safari FAQ: South Africa & Namibia | Ripley Safaris',
    description: 'Answers to 20 common questions about hunting in South Africa and Namibia — cost, species, firearms, trophy export, travel and quotes.',
    kicker: 'FAQ', h1: 'Hunting safari <em>questions answered</em>',
    lede: 'Direct answers to what international hunters ask before booking a South African or Namibian hunting safari.',
    hero: { id: 'image00243', alt: 'Blesbok grazing on open grassland', pos: '50% 50%' }, schema: 'FAQPage',
    faqIds: 'all',
    cta: { title: 'Still have a <em>question?</em>', text: 'Message us on WhatsApp or send an enquiry — we reply with details tailored to your trip.' },
  },

  travel: {
    path: '/travel-planning/', nav: null,
    title: 'Hunting Safari Travel Planning | Ripley Safaris',
    description: 'How to plan your trip to a hunting safari near Rustenburg: flights, entry documents, firearms, trophies, what to pack and what Ripley Safaris arranges.',
    kicker: 'Travel planning', h1: 'Planning your <em>trip</em>',
    lede: 'A step-by-step checklist for international hunters travelling to Rustenburg, South Africa.',
    hero: { id: 'image00239', alt: 'Giraffe tower on the reserve', pos: '50% 50%' }, schema: 'Article',
    sections: [
      { kicker: 'Step 1', h2: 'Choose dates and <em>request a quote</em>', html: `<p>Decide how long you want to hunt, which species you want most and whether you are bringing a non-hunter. <a href="/contact/">Send us an enquiry</a>; we confirm availability and send a written quote. Hunters travelling from the United States, Germany, the United Kingdom, France and the Netherlands should allow plenty of lead time for permits.</p>` },
      { kicker: 'Step 2', h2: 'Flights and <em>arrival</em>', html: `<p>Most international visitors fly into a major South African airport, usually OR Tambo International near Johannesburg. Airport pick-up and drop-off are included in the package; international and internal flights are not. Tell us your arrival details as soon as they are booked. Note that the day fee for the day of arrival and the first night in camp is charged in addition to the package.</p>` },
      { kicker: 'Step 3', h2: 'Passport, visas and <em>health</em>', html: `<p>Check that your passport is valid for your trip and that you meet South Africa’s visa and entry rules for your nationality — these differ by country. Consult a travel-health clinic about vaccinations and any medication, and arrange travel and trophy insurance. We cannot give personal medical or immigration advice.</p>` },
      { kicker: 'Step 4', h2: `Firearms and <em>ammunition</em>`, html: `<p>You may bring your own rifle with a temporary import permit from the ${EXT.saps}, or use a hire rifle (hire and ammunition are charged separately). Airlines have their own rules for firearm carriage, so check early. Hunters travelling to Namibia as well need to plan firearm transit — see <a href="/hunting-safaris-namibia/">Namibia hunts</a>.</p>` },
      { kicker: 'Step 5', h2: 'Trophies, shipping and <em>import</em>', html: `<p>Plan your trophy route before you hunt: export from South Africa, a taxidermist or shipping agent, and your home-country import permits (for United States hunters, the ${EXT.fws}; for wildlife trade generally, ${EXT.cites}). Shipping, taxidermy and the trophy handling fee are not in the package price.</p>` },
      { kicker: 'Step 6', h2: 'What to <em>pack</em>', html: `
        <ul class="checks" role="list"><li>Neutral, quiet clothing (khaki, olive, brown) and layers — mornings can be cold, afternoons warm.</li><li>Broken-in hunting boots and comfortable socks.</li><li>Hat, sunglasses and sun protection; insect repellent.</li><li>Binoculars, and your rifle only if you have your permit.</li><li>Prescription medication, copies of your documents, and a type M/N power adaptor (South Africa uses 230 V).</li><li>Gratuities in cash, at your discretion.</li></ul>` },
    ],
    faqIds: [10, 11, 12, 13],
    cta: { title: 'Start planning your <em>trip</em>', text: 'We will confirm dates, arrival logistics and what to bring.' },
  },

  ethics: {
    path: '/ethical-hunting-and-conservation/', nav: null,
    title: 'Ethical Hunting & Conservation | Ripley Safaris',
    description: 'How Ripley Safaris approaches ethical hunting, professional guidance and responsible trophy practice on a privately run reserve in South Africa.',
    kicker: 'Our approach', h1: 'Ethical hunting and <em>conservation</em>',
    lede: 'Ethics, professional guidance and accountability for every animal — how we hunt.',
    hero: { id: 'image00241', alt: 'Reviewing shot placement in the field', pos: '50% 50%' }, schema: 'Article',
    sections: [
      { kicker: 'Principles', h2: 'Ethics and <em>respect for the animal</em>', html: `
        <p>Ripley Safaris offers a high-quality, ethical experience guided by a dedicated professional hunter matched to every booking. Ethical hunting means selecting a mature, suitable trophy, taking time over shot placement and respecting the animal.</p>
        <p>Our professional hunters walk clients through shot placement before the hunt and review it in the field. Any animal wounded and found or lost is considered hunted and the full fee applies, which keeps the focus on a clean, responsible shot.</p>` },
      { kicker: 'Responsibility', h2: 'Regulation and <em>transparency</em>', html: `
        <p>Hunting in South Africa takes place on private land under provincial and national legislation, and trophy export is controlled through permits and, for listed species, ${EXT.cites}. Hunting licence fees are included in our package prices. Visitors should also check their own country’s import rules and any conservation status information for the species they wish to hunt, such as the ${EXT.iucn}.</p>` },
      { kicker: 'Conservation', h2: 'Contributing to <em>conservation</em>', html: `
        <p>Our approach is to offer more than a hunt — an immersive African experience, with a tour of the Paul Kruger Museum on the reserve, where clients can enjoy the beauty and challenge of the wild while contributing to conservation. We publish no conservation statistics on this page; if you would like to know how your hunt contributes, ask the team and we will explain.</p>` },
    ],
    faqIds: [4, 8],
    cta: { title: 'Hunt with <em>integrity</em>', text: 'Speak to our team about how we approach every hunt.' },
  },

  about: {
    path: '/about-ripley-safaris/', nav: 'About',
    title: 'About Ripley Safaris | Hunting Outfitter near Rustenburg',
    description: 'Ripley Safaris offers professionally guided hunting safaris on a historic reserve near Rustenburg, South Africa once owned by President Paul Kruger.',
    kicker: 'About Ripley Safaris', h1: 'Where history meets <em>the bushveld</em>',
    lede: 'A privately run reserve near Rustenburg with plains game hunting, a thatch-and-stone lodge and the Paul Kruger Museum.',
    hero: { id: 'image00259', alt: 'Giraffes above the bushveld canopy', pos: '80% 50%' }, schema: 'AboutPage',
    sections: [
      { kicker: 'Who we are', h2: 'Ripley Safaris at <em>Boekenhoutfontein</em>', html: `
        <p>Based on Farm a Boekenhoutfontein along the R565 near Rustenburg, in South Africa’s North West province, Ripley Safaris offers an exclusive hunting experience in thatch and stone-built lodging on a privately run reserve.</p>
        <p>Specialising in plains game hunting, we are committed to delivering a high-quality, ethical experience, guided by a dedicated professional hunter matched to every booking.</p>` },
      { kicker: 'Heritage', h2: 'The Paul Kruger <em>legacy</em>', html: `
        <p>Our reserve is a historic property once owned by former South African President Paul Kruger in the 1800s. His legacy lives on across the farm — from the Paul Kruger Museum, which houses his artefacts, to the sense of history that surrounds every hunt. Every guest receives a museum tour.</p>` },
      { kicker: 'What we offer', h2: 'Hunting, lodge and <em>custom safaris</em>', html: `
        <ul class="checks" role="list"><li><a href="/hunting-safaris-south-africa/">Guided hunting safaris in South Africa</a> — plains game hunting.</li><li><a href="/south-african-hunting-packages/">Fixed-price packages</a> of 6, 8 and 10 days, and custom itineraries.</li><li><a href="/hunting-lodge-rustenburg/">Lodge accommodation</a> with suites, boma and lounge.</li><li><a href="/hunting-safaris-namibia/">Cross-border Namibia hunts</a> arranged on request.</li><li>Enquiries about fishing and videography, subject to confirmation of availability.</li></ul>` },
    ],
    faqIds: [6, 7, 8],
    cta: { title: 'Come and <em>meet us</em>', text: 'Talk to our team about the hunt you have in mind.' },
  },

  contact: {
    path: '/contact/', nav: 'Contact',
    title: 'Contact & Request a Hunting Safari Quote | Ripley Safaris',
    description: 'Request a hunting safari quote from Ripley Safaris: enquiry form, WhatsApp +27 71 858 4498, email and our address near Rustenburg, South Africa.',
    kicker: 'Enquiries', h1: 'Let’s plan your <em>safari</em>',
    lede: 'Tell us about the hunt you have in mind and our team will be in touch with a tailored quote.',
    hero: { id: 'image00245', alt: 'Blesbok on the plains', pos: '40% 60%' }, schema: 'ContactPage',
  },
};
