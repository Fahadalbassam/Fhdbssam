// English is the source text; ar.js holds the Arabic for each string.
import AR from './ar.js'

const kept = { get() { try { return localStorage.getItem('lang') } catch { return null } }, set(v) { try { localStorage.setItem('lang', v) } catch { /* blocked storage: the choice lasts for this visit */ } } }
// A shared link can ask for a language: fhdbssam.com/?lang=ar#files/designs. Without one it is the language of the last visit.
const asked = new URLSearchParams(location.search).get('lang')
let lang = ['ar', 'en'].includes(asked) ? asked : kept.get() === 'ar' ? 'ar' : 'en'
if (lang === asked) kept.set(lang)
const listeners = []
const apply = () => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }
apply()
export const t = s => (lang === 'ar' && AR[s]) || s
export const rtl = () => lang === 'ar'
export const inThisLanguage = url => `${url}?lang=${lang}` // the room and the portfolio are two sites, so the language goes along in the link
export const onLanguage = fn => { listeners.push(fn) }
export function languageButton(b) { // offers the other language, written in that language
  const label = () => { b.textContent = rtl() ? 'English' : 'العربية'; b.lang = rtl() ? 'en' : 'ar' }
  b.onclick = () => { lang = rtl() ? 'en' : 'ar'; kept.set(lang); if (asked) { const url = new URL(location); url.searchParams.set('lang', lang); history.replaceState(history.state, '', url) } apply(); label(); listeners.forEach(fn => fn()) }
  label()
}
export const fileCount = n => {
  if (!rtl()) return `${n} ${n === 1 ? 'file' : 'files'}`
  return { one: 'ملف واحد', two: 'ملفان', few: `${n} ملفات`, many: `${n} ملفًا` }[new Intl.PluralRules('ar').select(n)] ?? `${n} ملف`
}
