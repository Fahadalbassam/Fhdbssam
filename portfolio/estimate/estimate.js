// The website estimator. It adds up a price, writes a brief and sends it when asked. Nothing is saved.
import { html, render } from '../html.js'
import { t, rtl, onLanguage, languageButton, inThisLanguage } from '../i18n.js'
import { PHONE } from '../addresses.js'
import { LANGUAGES, SAMPLES, wording } from './brief.js'
import { WEBSITES, QUOTE, PAGES, PAGE_PRICES, SECOND_LANGUAGE, SECOND, ALWAYS_NOT, GOOD_TO_KNOW, empty, choose, setPage, addons, lines, total, days, pagePrice, pageCount, full } from './rules.js'

const $ = id => document.getElementById(id), form = $('form'), brief = $('brief'), foot = $('foot')
const from = new URLSearchParams(location.search).get('from'), sample = Object.hasOwn(SAMPLES, from ?? '') ? SAMPLES[from] : ''
let s = empty

const words = { ar: wording('ar'), en: wording('en') }, say = () => words[rtl() ? 'ar' : 'en']
const plus = n => `\u200e+${say().money(n)}` // the mark keeps the plus sign in front of the number in Arabic too
const picked = () => WEBSITES.find(w => w.id === s.site)

const list = (name, items) => html`<h4>${t(name)}</h4><ul>${items.map(i => html`<li>${t(i)}</li>`)}</ul>`
const note = (title, items) => html`<details class="note" name="scope"><summary>${t(title)}</summary><ul>${items.map(i => html`<li>${t(i)}</li>`)}</ul></details>`
const more = o => o.needs ? note('What needs a quote', o.needs) : o.included && html`<details name="scope"><summary>${t('What’s included')}<span class="sr">: ${t(o.name)}</span></summary>${list('Included', o.included)}${list('Not included', o.not)}<p>${t('Usually takes')} ${say().daysText(o.days)}</p></details>`
const option = (type, name, o, on, price) => html`<div class="pick"><label class="option"><input type="${type}" name="${name}" value="${o.id}" ${on ? html`checked` : ''}><span class="what"><b>${t(o.name)}</b>${o.about && html`<small>${t(o.about)}</small>`}</span><span class="price" data-price="${name}-${o.id}">${price}</span></label>${more(o)}</div>`
const group = (id, title, hint, body) => html`<fieldset id="${id}"><legend>${t(title)}</legend>${hint && html`<p class="hint">${hint}</p>`}${body}</fieldset>`

function pagesHint() {
  const w = picked(), more = w.most - w.pages
  return (w.pages === 1 ? t('One page is included.') : t('The home page and four more are included.')) + ' ' + (rtl() ? `يمكنك إضافة ${say().plural(more, 'صفحة', 'صفحتين', 'صفحات', 'صفحة', 'صفحة')}.` : `You can add ${more} more.`)
}
function drawChoices() {
  const w = picked()
  render($('choices'), html`${w && html`
    ${group('languages', 'Which language?', '', html`<div class="chips">${LANGUAGES.map(([id, name]) => html`<label class="chip"><input type="radio" name="language" value="${id}" ${s.language === id ? html`checked` : ''}><span>${t(name)}<i data-price="language-${id}"></i></span></label>`)}</div><p class="hint under">${t('A second language is SAR 150 for each page.')} ${t(SECOND.included[0])}. ${t('You send the text in both languages.')}</p>`)}
    ${group('pages', 'Which pages?', pagesHint(), html`${note('How are extra pages priced?', PAGE_PRICES)}${PAGES.map(p => option('checkbox', 'pages', p, s.pages.includes(p.id), ''))}`)}
    ${group('extras', 'Do you need booking or inquiries?', t('A WhatsApp button and a map are already included.'), addons(s).map(a => option('checkbox', 'add', a, s.add.includes(a.id), plus(a.price))))}`}
    ${s.site && html`<fieldset id="you"><legend>${t('About you and your project')}</legend>
      <label class="field"><b>${t('Your name')}</b><input name="who" maxlength="80" autocomplete="name" required value="${s.who}"></label>
      <label class="field"><b>${t('Your email')}</b><input name="email" type="email" dir="ltr" maxlength="254" autocomplete="email" required value="${s.email}"></label>
      <label class="field"><b>${t('Business name')} <small>${t('optional')}</small></b><input name="name" maxlength="80" autocomplete="organization" value="${s.name}"></label>
      <label class="field"><b>${t(w ? 'Anything I should know?' : 'What do you need?')} ${w && html`<small>${t('optional')}</small>`}</b><textarea name="note" rows="4" maxlength="600">${s.note}</textarea></label></fieldset>`}`)
}
// prices and limits that move with the other answers
function refresh() {
  for (const p of PAGES) {
    const price = form.querySelector(`[data-price="pages-${p.id}"]`); if (!price) break
    const cost = pagePrice(s, p.id); price.textContent = cost ? plus(cost) : t('Included')
    price.closest('label').querySelector('input').disabled = full(s) && !s.pages.includes(p.id)
  }
  const both = form.querySelector('[data-price="language-both"]'); if (both) both.textContent = ' ' + plus(SECOND_LANGUAGE * pageCount(s))
  for (const a of s.site && picked() ? addons(s) : []) { // the form means something else once there is a Contact page
    const label = form.querySelector(`[data-price="add-${a.id}"]`).closest('label'); label.querySelector('input').checked = s.add.includes(a.id); label.querySelector('b').textContent = t(a.name); label.querySelector('small').textContent = t(a.about)
  }
  drawBrief()
}

const message = () => say().message(s, { from })
const wa = () => `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(message())}`
function drawBrief() {
  const w = picked()
  render(brief.querySelector('.sum'), !s.site ? html`<p class="soft">${t('Pick a website to see its price.')}</p>` : !w ? html`<p class="total">${t('Request a quote')}</p><p class="soft">${t('Tell me what you need, and I will reply with a price.')}</p>` : html`
    <ul>${lines(s).map(l => html`<li><span>${say().lineName(l)}</span><span>${say().money(l.price)}</span></li>`)}</ul>
    <p class="total"><span>${t('Estimated price')}</span><b>${say().money(total(s))}</b></p><p class="soft">${t('I’ll confirm the scope, timeline, and final quote after reviewing your brief.')}</p>
    <p>${t('Usually takes')} ${say().daysText(days(s))} ${t('once I have your content')}</p>`)
  render(brief.querySelector('.covered'), html`${w && html`<h3>${t('Included')}</h3><p>${[say().pagesText(Math.max(pageCount(s), 1)), say().editsText(w.edits), t('phone layout'), t('WhatsApp button'), t('map and hours'), t('social links'), ...(w.google ? [t('set up for Google')] : [])].join(say().comma)}</p>
    <h3>${t('Not included')}</h3><ul>${ALWAYS_NOT.map(i => html`<li>${t(i)}</li>`)}</ul><h3>${t('Good to know')}</h3><ul>${GOOD_TO_KNOW.map(i => html`<li>${t(i)}</li>`)}</ul>`}`)
  brief.querySelector('.send').hidden = !s.site; brief.querySelector('.note').hidden = !w
  render(foot, s.site ? html`<p>${w && html`<small>${t('Estimated price')}</small>`}<b>${w ? say().money(total(s)) : t('Request a quote')}</b></p><a href="#brief">${t('See the brief')}</a>` : html``); foot.hidden = !s.site
  links()
}
const links = () => { brief.querySelector('[data-wa]').href = wa(); if (sent && message() !== sent) tell('') } // after a change it can be sent again

// Sending: the visitor's own fields are checked here, then Cloudflare checks it is a person, then the server emails the brief.
const KEY = '0x4AAAAAAHCV_m_MwKP8KhYJ' // public by design; its secret half is on the server
const WRONG = { who: 'Write your name, without links.', email: 'Write an email address I can reply to.', note: 'Tell me what you need.', check: 'I could not check that you are a person. Try again, or send it by WhatsApp.', send: 'It was not sent. Try again, or send it by WhatsApp.' }
let sent = '', busy = false, said = '', failed = '' // said and failed are kept in English, so they follow the page's language
function tell(text, field = '') {
  said = text; failed = field; if (text !== 'Sent') sent = ''
  const button = brief.querySelector('[data-send]'); button.disabled = busy || !!sent; button.textContent = t(busy ? 'Sending…' : sent ? 'Sent' : 'Send my brief')
  brief.querySelector('.said').textContent = sent ? `${t('Thanks for your brief. I usually reply within a day.')} ${t('A copy is on its way to your email.')}` : t(text)
  for (const input of form.querySelectorAll('.field :is(input, textarea)')) {
    const wrong = input.name === field; input.toggleAttribute('aria-invalid', wrong); input.parentElement.querySelector('.wrong')?.remove()
    if (wrong) { const p = document.createElement('span'); p.className = 'wrong'; p.id = 'wrong'; p.textContent = t(text); input.after(p); input.setAttribute('aria-describedby', 'wrong') } else input.removeAttribute('aria-describedby')
  }
}
let script // loaded once a website is picked, so someone only reading prices never asks for it
const guard = () => script ??= new Promise((ready, no) => { const el = document.createElement('script'); el.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; el.onload = () => ready(window.turnstile); el.onerror = () => { script = undefined; el.remove(); no(new Error('check')) }; document.head.append(el) })
// a token works once, so each try makes its own check and removes it after
async function person() {
  const turnstile = await guard(), box = brief.querySelector('.check'); let id
  try { return await new Promise((ok, no) => { const stop = () => no(new Error('check')); id = turnstile.render(box, { sitekey: KEY, action: 'brief', appearance: 'interaction-only', language: rtl() ? 'ar' : 'en', callback: ok, 'error-callback': stop, 'expired-callback': stop, 'timeout-callback': stop, 'unsupported-callback': stop }) }) } finally { if (id) turnstile.remove(id) }
}
async function send() {
  if (busy || sent) return
  const field = name => form.elements[name], wrong = !s.who.trim() ? 'who' : !s.email.trim() || !field('email').checkValidity() ? 'email' : !picked() && !s.note.trim() ? 'note' : ''
  if (wrong) { tell(WRONG[wrong], wrong); field(wrong).focus(); return }
  const text = message(), body = { ...s, lang: rtl() ? 'ar' : 'en', from }
  busy = true; tell('')
  try {
    const token = await person(), r = await fetch('/api/brief', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, token }) })
    const answer = await r.json(); busy = false
    if (r.ok && answer.sent) { sent = text; tell('Sent') } else { const at = ['who', 'email', 'note'].includes(answer.error) ? answer.error : ''; tell(WRONG[answer.error] ?? WRONG.send, at); if (at) field(at).focus() }
  } catch (e) { busy = false; tell(WRONG[e.message] ?? WRONG.send) }
}

function draw() {
  document.title = `${t('Website estimate')} | ${t('Fahad Al-Bassam')}`
  const home = inThisLanguage('/'), back = sample ? [t(sample), `${home}#files/designs/${from}`] : [t('Freelancing'), `${home}#about/freelancing`]
  $('crumbs').setAttribute('aria-label', t('Fahad Al-Bassam'))
  render($('crumbs'), html`<ol><li><a class="me" href="${home}">${t('Fahad Al-Bassam')}</a></li><li><a class="back" href="${back[1]}">${back[0]}</a></li><li aria-current="page">${t('Website estimate')}</li></ol>`)
  render(form, html`<h1>${t('What does your website need?')}</h1><p class="lead">${t('Pick what you need and see an estimated price. Then send it to me, and I will reply to you.')}</p>
    ${group('sites', 'What are we making?', '', [...WEBSITES, QUOTE].map(w => option('radio', 'site', w, s.site === w.id, w.price ? say().money(w.price) : t('Request a quote'))))}<div id="choices"></div>`)
  render(brief, html`<h2>${t('Your brief')}</h2><div class="sum" role="status"></div><details class="note"><summary>${t('What’s covered, and good to know')}</summary><div class="covered"></div></details>
    <div class="send"><h3>${t('Send me your project brief')}</h3><div class="check"></div><button type="button" class="main" data-send></button><p class="said" role="status"></p><div><a class="see" data-wa target="_blank" rel="noopener">${t('Send by WhatsApp')}</a><button type="button" class="see" data-copy>${t('Copy brief')}</button></div>
    <p class="soft">${t('Your brief comes to me, and you get a copy by email.')}</p></div>`)
  drawChoices(); if (sent) sent = message(); refresh(); tell(said, failed)
}

form.addEventListener('submit', e => e.preventDefault())
form.addEventListener('change', e => {
  const { name, value, checked } = e.target
  if (name === 'site') { s = choose(s, value); drawChoices(); guard().catch(() => {}) } else if (name === 'language') s = { ...s, language: value }
  else if (name === 'pages') s = setPage(s, value, checked)
  else if (name === 'add') s = { ...s, add: checked ? [...s.add, value] : s.add.filter(x => x !== value) }
  else return
  refresh()
})
// the details share a name, so opening one closes the other. If that one was above, the page is moved so the one just pressed stays where it was.
form.addEventListener('click', e => { const pressed = e.target.closest('summary'); if (!pressed) return; const was = pressed.getBoundingClientRect().top; requestAnimationFrame(() => scrollBy({ top: pressed.getBoundingClientRect().top - was, behavior: 'instant' })) })
form.addEventListener('input', e => { if (['who', 'email', 'name', 'note'].includes(e.target.name)) { s = { ...s, [e.target.name]: e.target.value }; if (failed === e.target.name) tell(''); links() } })
brief.addEventListener('click', async e => {
  if (e.target.closest('[data-send]')) return send()
  const b = e.target.closest('[data-copy]')
  if (!b) return
  try { await navigator.clipboard.writeText(message()) } catch { prompt(t('Copy brief'), message()); return } // the clipboard can be blocked
  b.textContent = t('Copied'); b.setAttribute('aria-live', 'polite'); setTimeout(() => { b.textContent = t('Copy brief') }, 2000)
})
// The brief stays in view beside the form, without a scroll bar of its own. When it is taller than the window it moves with the page until its end shows, and stays there.
const settle = () => brief.style.setProperty('--top', `${Math.min(24, innerHeight - brief.offsetHeight - 24)}px`)
new ResizeObserver(settle).observe(brief); addEventListener('resize', settle)
languageButton($('lang')); onLanguage(draw); draw()
