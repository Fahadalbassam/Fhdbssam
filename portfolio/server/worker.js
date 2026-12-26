// The only code that runs on the server: it takes a website brief, checks it, adds it to my private invoice page, and emails it to me with a copy to the visitor.
// Every other address is a plain file.
import { PORTFOLIO, EMAIL, INVOICES } from '../addresses.js'
import { WEBSITES, QUOTE, PAGES, ADDONS, empty, pageCount, total } from '../estimate/rules.js'
import { LANGUAGES, SAMPLES, wording } from '../estimate/brief.js'
import { letter } from './email.js'
import { request as forInvoices } from './request.js'

const SITE = new URL(PORTFOLIO).hostname, SENDER = `hello@${SITE}`, LARGEST = 20_000
const reply = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })
const LINK = /:\/\/|www\.|[\w-]\.[a-z]{2,}/i

// Only known choices and short text get through. Prices are never taken from the browser: they are added up again here.
export function read(body) {
  const word = (v, most) => typeof v === 'string' && v.length <= most ? v.trim() : null
  const some = (v, from) => Array.isArray(v) && v.length <= from.length && new Set(v).size === v.length && v.every(id => from.some(o => o.id === id)) ? v : null
  const s = { ...empty, site: body?.site, language: body?.language, pages: some(body?.pages, PAGES), add: some(body?.add, ADDONS), who: word(body?.who, 80), email: word(body?.email, 254), name: word(body?.name, 80), note: word(body?.note, 600) }
  const w = WEBSITES.find(w => w.id === s.site)
  if (Object.values(s).includes(null) || !(w || s.site === QUOTE.id) || !LANGUAGES.some(([id]) => id === s.language)) return { error: 'brief' }
  if (!w) { s.pages = []; s.add = [] } // left over from a website picked earlier
  else if (pageCount(s) > w.most) return { error: 'brief' }
  if (!s.who || /[\r\n<>"]/.test(s.who) || LINK.test(s.who)) return { error: 'who' }
  if (!/^[^\s@<>",;:()[\]\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(s.email)) return { error: 'email' }
  if (/[\r\n]/.test(s.name)) return { error: 'brief' }
  if (!w && !s.note) return { error: 'note' }
  return { s, lang: body.lang === 'ar' ? 'ar' : 'en', from: Object.hasOwn(SAMPLES, body.from ?? '') ? body.from : '' }
}

async function human(token, ip, secret) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret, response: token, ...(ip && { remoteip: ip }) }), signal: AbortSignal.timeout(10_000) })
  if (!r.ok) throw new Error(`siteverify ${r.status}`)
  const seen = await r.json()
  return seen.success === true && seen.action === 'brief' && [SITE, `www.${SITE}`].includes(seen.hostname)
}

// saved is the request's id on the invoice page, or nothing if it could not be saved there. Then my email says so, and nothing is lost quietly.
export function emails({ s, lang, from }, saved) {
  const { t, comma, money, message } = wording(lang), quote = s.site === QUOTE.id, about = `${s.who}${comma}${quote ? t('quote request') : money(total(s))}`
  // a stranger's address can be typed into the form, so links in free text are never passed on to it
  const clean = v => LINK.test(v) ? '' : v, theirs = { ...s, name: clean(s.name), note: clean(s.note) }
  const hello = `${t('Hi')} ${s.who}${lang === 'ar' ? '،' : ','}`, thanks = t('Thanks for your brief. I usually reply within a day.'), next = t('I’ll confirm the scope, timeline, and final quote after reviewing your brief.'), add = t('To add anything, just reply to this email.'), stray = t('If you did not send this brief, you can ignore this email.')
  return [
    { from: `Website brief <${SENDER}>`, to: [EMAIL], reply_to: s.email, subject: `${t('New website brief')}: ${about}`, text: [message(s, { from }), saved ? `${t('Open the request')}: ${INVOICES}/#request-${saved}` : t('This brief is not on your invoice page. Add it there yourself.')].join('\n\n'),
      html: letter({ s, lang, from, preview: about, title: `${t('New brief from')} ${s.who}`, intro: [t('Reply to this email to answer them directly.'), ...(saved ? [] : [t('This brief is not on your invoice page. Add it there yourself.')])], brief: t('The brief'), button: saved && [t('Open the request'), `${INVOICES}/#request-${saved}`] }) },
    { from: `${t('Fahad Al-Bassam')} <${SENDER}>`, to: [s.email], reply_to: EMAIL, subject: t('I received your website brief'),
      text: [hello, `${thanks} ${next}`, add, `${t('Fahad Al-Bassam')}\n${PORTFOLIO}`, `${t('Your copy')}\n\n${message(theirs, { from, copy: true })}`, stray].join('\n\n'),
      html: letter({ s: theirs, lang, from, preview: thanks, title: t('I received your website brief'), intro: [hello, `${thanks} ${next}`, add], brief: t('Your brief'), button: [t('See my work'), `${PORTFOLIO}?lang=${lang}`], foot: stray }) },
  ]
}

async function brief(request, env) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } })
  if (request.headers.get('Origin') !== new URL(request.url).origin || !request.headers.get('Content-Type')?.startsWith('application/json')) return reply(403, { error: 'check' })
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY) return reply(503, { error: 'send' })
  if (+request.headers.get('Content-Length') > LARGEST) return reply(413, { error: 'brief' })
  let body; try { const text = await request.text(); if (text.length > LARGEST) return reply(413, { error: 'brief' }); body = JSON.parse(text) } catch { return reply(400, { error: 'brief' }) }
  const asked = read(body); if (asked.error) return reply(400, asked)
  try {
    if (!await human(body.token, request.headers.get('CF-Connecting-IP'), env.TURNSTILE_SECRET)) return reply(403, { error: 'check' })
    let saved; try { saved = await env.INBOX.add(forInvoices(asked)) } catch (e) { console.error('brief not saved:', e.message) }
    // both emails go in one call, so either both are sent or neither is
    const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(emails(asked, saved)), signal: AbortSignal.timeout(15_000) })
    if (!r.ok) throw new Error(`resend ${r.status}`)
  } catch (e) { console.error('brief not sent:', e.message); return reply(502, { error: 'send' }) }
  return reply(200, { sent: true })
}
export default { fetch: (request, env) => new URL(request.url).pathname === '/api/brief' ? brief(request, env) : env.ASSETS.fetch(request) }
