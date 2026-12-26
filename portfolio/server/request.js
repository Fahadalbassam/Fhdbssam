// A website brief, as my private invoice page keeps it: both languages for the documents, and prices added up here, never taken from the browser.
import { WEBSITES, QUOTE, lines, total, days } from '../estimate/rules.js'
import { wording } from '../estimate/brief.js'

export function request({ s, lang, from }) {
  const both = f => ['ar', 'en'].map(l => f(wording(l), l === 'ar' ? '؛ ' : '; ')), w = WEBSITES.find(w => w.id === s.site), { facts } = wording('en')
  return {
    lang, who: s.who, email: s.email, name: s.name, note: s.note, title: (w ?? QUOTE).name, quote: !w, total: total(s), days: days(s)[1], rounds: w?.edits ?? 1,
    facts: facts(s, from).filter(([name]) => name !== 'Name'),
    items: w ? lines(s).map(l => ({ name: both(({ lineName }) => lineName(l)), note: both(({ t }, semi) => (l.included?.map(t) ?? (l.about ? [t(l.about)] : [])).join(semi)), price: l.price })) : [{ name: both(({ t }) => t(QUOTE.name)), note: ['', ''], price: 0 }],
    not: lines(s).flatMap(l => l.not ?? []).map(n => both(({ t }) => t(n))),
  }
}
