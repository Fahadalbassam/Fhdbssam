// What can be estimated, and what it costs in riyals. No page code here, so it can be tested alone.
// Prices, limits and working days are the ones in the package builder. Anything not listed here is a quote.
const FREE = 'A WhatsApp button, a map with your hours, your social links, and a button to a booking link you already have'
export const WEBSITES = [
  { id: 'small', name: 'A page for your business', about: 'One page with up to 3 sections', price: 350, days: [2, 4], pages: 1, most: 3, edits: 1, start: [],
    included: ['1 page with up to 3 sections, such as services, photos and about you', FREE, '1 round of changes, meaning one list sent together'], not: ['More than 3 sections. For those, pick the landing page'] },
  { id: 'landing', name: 'Landing page', about: 'One long page for a product, an offer or an ad, up to 8 sections', price: 700, days: [5, 8], pages: 1, most: 3, edits: 2, start: [],
    included: ['1 long page with up to 8 sections, such as services, reviews, common questions, an offer and how it works', FREE, '2 rounds of changes, each one list sent together'], not: ['Running your ads'] },
  { id: 'business', name: 'Business website', about: 'Up to 5 pages, such as about, services, work and contact', price: 1600, days: [10, 15], pages: 5, most: 8, edits: 2, google: true, start: ['about', 'services', 'gallery', 'contact'],
    included: ['The home page with up to 8 sections, and 4 more pages', 'Setup in Google Search Console, under your Google account', FREE, '2 rounds of changes, each one list sent together'], not: ['A promised place in Google results'] },
]
export const QUOTE = { id: 'quote', name: 'Something else', about: 'A store, a system, a redesign, or you are not sure yet',
  needs: ['Online stores and online payments', 'Customer accounts and sign-in', 'Dashboards, databases and booking systems made for you', 'Advanced forms, app-like features and links to other systems', 'A redesign of a site you already have'] }
export const PAGES = [
  { id: 'about', name: 'About us', about: 'Your story and what you do, mostly text', price: 75 }, { id: 'services', name: 'Services and prices', about: 'A list of your services, with or without prices', price: 125 }, { id: 'gallery', name: 'Work or photos', about: 'A gallery of your work or your place', price: 125 },
  { id: 'contact', name: 'Contact', about: 'Your contact details, a map and one inquiry form', price: 125 }, { id: 'faq', name: 'Common questions', about: 'Your customers’ questions with short answers', price: 75 }, { id: 'team', name: 'Team', about: 'Names and roles, with a photo of each person', price: 75 },
]
export const ADDONS = [
  { id: 'form', name: 'Inquiry form', about: 'Visitors write to you, and it reaches your email', price: 50, days: [1, 1],
    included: ['One standard form for a name, contact details and a message', 'Each message goes to one email address of yours'], not: ['Advanced forms or links to other systems. Those need a quote'] },
  { id: 'calendar', name: 'Booking calendar', about: 'Through a ready-made tool. If it has a subscription, you pay it', price: 100, days: [1, 2],
    included: ['Setup of one ready-made booking tool, under your account', 'Your standard services and working hours', 'The calendar on your site, where visitors pick a day and a time'], not: ['The tool’s subscription, if it has one', 'Online payment, a booking system made for you, or links to other systems. Those need a quote'] },
]
export const SECOND_LANGUAGE = 150 // for each page
export const SECOND = { included: ['Each page again in the second language, laid out in its own direction'], not: ['The translation. You send the text in both languages'] }
export const ALWAYS_NOT = ['Your domain, hosting and paid tools, unless your quote says otherwise', 'Text, images and a logo. You send these, unless we agree that I make them', 'Dashboards, databases, customer accounts and other custom features. Each needs its own quote']
export const GOOD_TO_KNOW = ['The working days start once I have your text, images and logo, and the first payment if we agreed on one.', 'Late feedback can move the delivery date.', 'A round of changes is one list, sent together, within what we agreed. Fixing my own mistakes never uses a round.', 'New pages, new features, a big redesign or a change in what we agreed may cost extra.', 'Anything outside the agreed scope gets its own price, and I start it only after you approve it.']
export const PAGE_PRICES = ['SAR 75: simple pages that are mostly text', 'SAR 125: pages with more layout, a gallery, prices or a form', 'Custom features on a page need a quote']
const PAGE_DAYS = [1, 2], LANGUAGE_DAYS = [2, 4]

export const empty = { site: '', language: 'ar', pages: [], add: [], who: '', email: '', name: '', note: '' }
const site = s => WEBSITES.find(w => w.id === s.site)
// The Contact page comes with a form. Adding that page takes the paid form off, so one form is never charged twice. Picking it again after that means a second form.
const withPages = (s, pages) => ({ ...s, pages, add: pages.includes('contact') && !s.pages.includes('contact') ? s.add.filter(id => id !== 'form') : s.add })
export const choose = (s, id) => ({ ...withPages(s, [...(WEBSITES.find(w => w.id === id)?.start ?? [])]), site: id })
export const setPage = (s, id, on) => withPages(s, on ? [...s.pages, id] : s.pages.filter(x => x !== id))
const SECOND_FORM = { name: 'Second inquiry form', about: 'Your Contact page already has a form. Add this only if you want another one' }
export const addons = s => ADDONS.map(a => a.id === 'form' && s.pages.includes('contact') ? { ...a, ...SECOND_FORM } : a)
export const pageCount = s => site(s) ? 1 + s.pages.length : 0
export const full = s => !!site(s) && pageCount(s) >= site(s).most
// the dearest pages use the included places, so the client pays the least
export const paidPages = s => site(s) ? s.pages.map(id => PAGES.find(p => p.id === id)).sort((a, b) => b.price - a.price).slice(site(s).pages - 1) : []

// Each line is { name, price, days, count? }. A quote has no lines.
export function lines(s) {
  const w = site(s); if (!w) return []
  return [w, ...paidPages(s).map(p => ({ name: p.name, price: p.price, about: p.about, days: PAGE_DAYS, page: true })),
    ...(s.language === 'both' ? [{ name: 'Second language', count: pageCount(s), price: SECOND_LANGUAGE * pageCount(s), days: LANGUAGE_DAYS, ...SECOND }] : []),
    ...addons(s).filter(a => s.add.includes(a.id))]
}
export const total = s => lines(s).reduce((sum, l) => sum + l.price, 0)
export const days = s => lines(s).reduce(([a, b], l) => [a + l.days[0], b + l.days[1]], [0, 0])
// what one more page would add now: nothing while an included place is free
export const pagePrice = (s, id) => s.pages.includes(id) ? paidPages(s).find(p => p.id === id)?.price ?? 0 : total({ ...s, language: 'ar', pages: [...s.pages, id] }) - total({ ...s, language: 'ar' })
