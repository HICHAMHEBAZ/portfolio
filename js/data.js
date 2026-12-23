// All page content lives here. Edit text and images in this file only.
export const IMG = 'assets/img/';
export const imgPath = (file) => IMG + file;

export const PROFILE = {
  name: 'Hicham Hebaz',
  email: 'hichamhebaz.dev@gmail.com',
  // international digits, no plus or spaces (e.g. 212600000000); the WhatsApp buttons stay hidden while empty
  whatsapp: '',
  city: 'Rabat, Morocco',
  linkedin: 'https://www.linkedin.com/in/hicham-hebaz/',
  // paste the profile URLs here; footer links stay hidden while these are empty
  instagram: '',
  behance: '',
};

// opening line of the WhatsApp chat, shown to the visitor before they send it
export const WHATSAPP_TEXT = 'Hi Hicham, I saw your portfolio and I would like to talk about a project.';

// What I write about. Each entry is one "tape" on the shelf; the single button below
// them goes to PROFILE.linkedin.
export const WRITING = [
  {
    side: 'A',
    topic: 'Language',
    title: 'Why Darija sells',
    hook: 'People buy in the language they think in. A caption in Darija is a conversation, not an announcement.',
  },
  {
    side: 'B',
    topic: 'Storytelling',
    title: 'One story, nine frames',
    hook: 'How a single idea can carry a whole grid, and why the profile view is a campaign of its own.',
  },
  {
    side: 'A',
    topic: 'Strategy',
    title: 'Research before Photoshop',
    hook: 'The brief is never the problem. The market is. Notes on reading it before designing anything.',
  },
  {
    side: 'B',
    topic: 'Media',
    title: 'Who decides what we read?',
    hook: 'Media literacy, attention, and the questions brands should be asking about their own content.',
  },
];

export const PROJECTS = [
  {
    id: 'tafilalt',
    challenge: 'Make young Moroccans see a region they scroll past as a place worth the trip.',
    idea: 'Nine posts that work twice: one by one as a story, together as a single picture on the profile.',
    title: 'Tafilalt',
    tag: 'Tourism campaign',
    year: '2025',
    cover: 'tafilalt-ksar.webp',
    blurb: 'Nine Instagram posts that read as one picture: oases, mud-brick ksour, the people of the region. Written in Darija, cut like a paper collage, with a red sun repeating across the grid.',
    role: ['Concept', 'Darija copy', 'Art direction', 'Grid design'],
    gallery: ['tafilalt-caravan.webp', 'tafilalt-oasis-eyes.webp', 'tafilalt-pride.webp', 'tafilalt-mountains.webp',
      'tafilalt-oasis.webp', 'tafilalt-ksar.webp', 'tafilalt-people.webp', 'tafilalt-heritage.webp', 'tafilalt-dunes.webp'],
  },
  {
    id: 'okla',
    challenge: 'A new restaurant with no audience, opening into a crowded food scene.',
    idea: 'Look established from day one: one green-and-cream system, menu heroes, and an offer people screenshot.',
    title: 'Okla Bio',
    tag: 'Restaurant social media',
    year: '2024',
    cover: 'okla-healthy.webp',
    blurb: 'Launch content for a healthy-food restaurant: a brand intro, menu hero shots, a 36% discount offer and delivery posts, all in one deep-green system.',
    role: ['Content plan', 'Post design', 'Offer copy'],
    gallery: ['okla-welcome.webp', 'okla-healthy.webp', 'okla-beffy.webp', 'okla-poulet.webp', 'okla-delivery.webp', 'okla-why.webp'],
  },
  {
    id: 'wa3i',
    challenge: 'Talk about media manipulation without lecturing anyone.',
    idea: 'Ask the questions in Darija and let the collage make the argument.',
    title: 'Wa3i Media',
    tag: 'Media literacy series',
    year: '2025',
    cover: 'wa3i-01.webp',
    blurb: 'A Darija carousel asking who decides what we read. Red-and-black collage, old TVs and crumpled newspapers to make the point before the caption does.',
    role: ['Script', 'Collage design', 'Arabic typography'],
    gallery: ['wa3i-01.webp', 'wa3i-02.webp', 'wa3i-03.webp'],
  },
  {
    id: 'mrnk',
    title: 'MRNK',
    tag: 'Performance ad',
    year: '2024',
    cover: 'mrnk.webp',
    blurb: 'Ad for a growth service: reach the most customers for less. Arabic headline, phone mockup and arrows pointing one way.',
    role: ['Ad copy', 'Layout'],
    gallery: ['mrnk.webp'],
  },
  {
    id: 'on',
    title: 'Gold Standard',
    tag: 'Product visual',
    year: '2024',
    cover: 'on-whey.webp',
    blurb: 'Supplement composite: two hands reaching for the tub through a lit doorway.',
    role: ['Photo compositing'],
    gallery: ['on-whey.webp'],
  },
  {
    id: 'gaap',
    title: 'UK GAAP Hiring',
    tag: 'Recruitment ad',
    year: '2024',
    cover: 'uk-gaap.webp',
    blurb: 'Hiring post for UK GAAP accountants in Casablanca. Grid paper, sticker headline, one apply button.',
    role: ['Layout', 'Headline'],
    gallery: ['uk-gaap.webp'],
  },
  {
    id: 'dactylo',
    title: 'Dactylo',
    tag: 'Agency banner',
    year: '2025',
    cover: 'dactylo.webp',
    blurb: 'Cover banner for a creative agency: a typewriter on one side, a phone on the other.',
    role: ['Banner design', 'Copy'],
    gallery: ['dactylo.webp'],
  },
];

export const SERVICES = [
  {
    num: '01',
    title: 'Social media content',
    text: 'Monthly posts and carousels for Instagram, Facebook and TikTok, planned around your offers.',
    deliverables: ['Content calendar', 'Designed posts & carousels', 'Captions in Darija, French or English'],
    fit: 'Restaurants, shops, local brands',
  },
  {
    num: '02',
    title: 'Campaign creative',
    text: 'One idea, worked into a series: a launch, a season, a region, a cause.',
    deliverables: ['Concept & key visual', 'Instagram grid or carousel series', 'Ad variations'],
    fit: 'Tourism, events, NGOs',
  },
  {
    num: '03',
    title: 'Marketing strategy',
    text: 'Market research, positioning and a plan that says which channel does what.',
    deliverables: ['Market & competitor study', 'Positioning & personas', 'Channel plan with KPIs'],
    fit: 'New brands, relaunches',
  },
  {
    num: '04',
    title: 'Ads that convert',
    text: 'Paid social creative with one offer, one message and one clear action.',
    deliverables: ['Offer & hook copy', 'Static ads and short AI films', 'A/B variants'],
    fit: 'E-commerce, services, recruitment',
  },
  {
    num: '05',
    title: 'Content pipelines',
    text: 'I sit with your team while they make a format, then build the pipeline that makes it: script, board, approval, export.',
    deliverables: ['Workflow map with timings', 'Pipeline set to your brand rules', 'Handover to your team'],
    fit: 'Agencies, media teams, in-house studios',
  },
];

export const PROCESS = [
  { step: 'Brief & research', text: 'Who buys, why, from whom else. I read the market before I open Photoshop.' },
  { step: 'Strategy', text: 'Positioning, the message, and the channels that carry it.' },
  { step: 'Concept & copy', text: 'One idea and the words for it, in the language your audience actually speaks.' },
  { step: 'Design', text: 'Posts, grids, carousels and ads, built as a system so the next one is faster.' },
  { step: 'Measure', text: 'Reach, saves, clicks. Keep what works, change what doesn\'t.' },
];

export const FAQ = [
  { q: 'What does a project cost?', a: 'It depends on how many posts, which channels and how much strategy. Every quote is written and fixed before work starts. Send the brief and I\'ll reply with questions first, then the quote.' },
  { q: 'How does a project start?', a: 'Send the form below with what you sell and what you need. I reply with questions, then a plan and a quote.' },
  { q: 'Do you write the captions too?', a: 'Yes. Copy and design come together, in Darija, French or English. Most of my campaigns are written in Darija.' },
  { q: 'Do you only design, or plan as well?', a: 'Both. I have a master\'s in strategic marketing, so I can take a project from research to the last post.' },
  { q: 'Can you set up a pipeline for my team?', a: 'Yes. I watch how your team makes one format, then build the pipeline around your brand rules and approval steps. Tabaqat and the AI films above each run on one.' },
  { q: 'Are the films made with AI?', a: 'Yes. I write the brief, the idea and the shot list, choose the references and approve every frame. AI renders the shots. A person decides what stays.' },
  { q: 'Can you work remotely?', a: 'Yes. I\'m based in Rabat and work with clients anywhere in Morocco and abroad.' },
];
