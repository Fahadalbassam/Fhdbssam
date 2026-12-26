// The brief in words. The page shows it, and the server writes the emails from it, so both always say the same.
import AR from '../ar.js'
import { WEBSITES, QUOTE, PAGES, ALWAYS_NOT, GOOD_TO_KNOW, lines, total, days } from './rules.js'

export const LANGUAGES = [['ar', 'Arabic'], ['en', 'English'], ['both', 'Arabic and English']]
// the samples someone can come from: the way back leads there, and the brief mentions it
export const SAMPLES = { 'first-line': 'Awwal Al-Satr' }

export function wording(lang) {
  const ar = lang === 'ar', t = s => (ar && AR[s]) || s, comma = ar ? '، ' : ', ', semi = ar ? '؛ ' : '; '
  const money = n => ar ? `${n.toLocaleString('en')} ريال` : `SAR ${n.toLocaleString('en')}`
  const plural = (n, one, two, few, many, other) => ({ one, two, few: `${n} ${few}`, many: `${n} ${many}` }[new Intl.PluralRules('ar').select(n)] ?? `${n} ${other}`)
  const pagesText = n => ar ? plural(n, 'صفحة واحدة', 'صفحتان', 'صفحات', 'صفحة', 'صفحة') : `${n} ${n === 1 ? 'page' : 'pages'}`
  const editsText = n => ar ? plural(n, 'جولة تعديلات واحدة', 'جولتا تعديلات', 'جولات تعديلات', 'جولة تعديلات', 'جولة تعديلات') : `${n} ${n === 1 ? 'round' : 'rounds'} of changes`
  const daysText = ([a, b]) => ar ? `من ${a} إلى ${b} ${b > 10 ? 'يوم' : 'أيام'} عمل` : `${a} to ${b} working days`
  const lineName = l => (l.page ? `${t('Page')}: ` : '') + t(l.name) + (l.count > 1 ? `${comma}${pagesText(l.count)}` : '')
  const scope = l => [l.about && l.page && `  ${t(l.about)}`, l.included && `  ${t('Included')}: ${l.included.map(t).join(semi)}`, l.not && `  ${t('Not included')}: ${l.not.map(t).join(semi)}`].filter(Boolean)
  // what the visitor told me, as names and values
  function facts(s, from) {
    const w = WEBSITES.find(w => w.id === s.site)
    return [w && ['Language', t(LANGUAGES.find(([id]) => id === s.language)[1])], w && ['Pages', [t('Home'), ...PAGES.filter(p => s.pages.includes(p.id)).map(p => t(p.name))].join(comma)], ['Name', s.who.trim()], ['Email', s.email.trim()], ['Business name', s.name.trim()], SAMPLES[from] && ['Sample I liked', t(SAMPLES[from])]].filter(f => f && f[1])
  }
  // It carries the scope too, so what was agreed is written down. The visitor's own copy leaves out the lines addressed to me.
  function message(s, { from, copy = false } = {}) {
    const w = WEBSITES.find(w => w.id === s.site), row = (name, value) => value && `${t(name)}: ${value}`
    return [
      !copy && t('Hi Fahad, here is my website brief.'),
      (w ? [t('The scope and prices, as Fahad’s site shows them:'), ...lines(s).flatMap(l => [`- ${lineName(l)}: ${money(l.price)}`, ...scope(l)]), row('Estimated price', money(total(s))), row('Usually takes', `${daysText(days(s))} ${t('once I have your content')}`)] : [`- ${t(QUOTE.name)}: ${t('Request a quote')}`]).join('\n'),
      facts(s, from).map(([name, value]) => row(name, value)).join('\n'),
      s.note.trim() && row('Note', s.note.trim()),
      w && [`${t('Not included in the price')}:`, ...ALWAYS_NOT.map(i => `- ${t(i)}`)].join('\n'),
      w && [`${t('Good to know, from Fahad’s site')}:`, ...GOOD_TO_KNOW.map(i => `- ${t(i)}`)].join('\n'),
      w && !copy && t('This is a preliminary estimate. The scope, timeline and final quote are confirmed after you review it.'),
    ].filter(Boolean).join('\n\n')
  }
  return { t, comma, money, plural, pagesText, editsText, daysText, lineName, facts, message }
}
