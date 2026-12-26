// The website estimator. It adds up a price and writes a brief. Nothing is sent or saved from here.
import { html, render } from '../html.js'
import { t, rtl, onLanguage, languageButton, inThisLanguage } from '../i18n.js'
import { EMAIL, PHONE } from '../addresses.js'
import { WEBSITES, QUOTE, PAGES, PAGE_PRICES, SECOND_LANGUAGE, SECOND, ALWAYS_NOT, GOOD_TO_KNOW, empty, choose, setPage, addons, lines, total, days, pagePrice, pageCount, full } from './rules.js'

const $ = id => document.getElementById(id), form = $('form'), brief = $('brief'), foot = $('foot')
// the sample someone came from: the way back leads there, and the brief mentions it
const SAMPLES = { 'first-line': 'Awwal Al-Satr' }
const from = new URLSearchParams(location.search).get('from'), sample = Object.hasOwn(SAMPLES, from ?? '') ? SAMPLES[from] : ''
const LANGUAGES = [['ar', 'Arabic'], ['en', 'English'], ['both', 'Arabic and English']]
let s = empty

const money = n => rtl() ? `${n.toLocaleString('en')} ريال` : `SAR ${n.toLocaleString('en')}`
const plus = n => `\u200e+${money(n)}` // the mark keeps the plus sign in front of the number in Arabic too
const plural = (n, one, two, few, many, other) => ({ one, two, few: `${n} ${few}`, many: `${n} ${many}` }[new Intl.PluralRules('ar').select(n)] ?? `${n} ${other}`)
const pagesText = n => rtl() ? plural(n, 'صفحة واحدة', 'صفحتان', 'صفحات', 'صفحة', 'صفحة') : `${n} ${n === 1 ? 'page' : 'pages'}`
const editsText = n => rtl() ? plural(n, 'جولة تعديلات واحدة', 'جولتا تعديلات', 'جولات تعديلات', 'جولة تعديلات', 'جولة تعديلات') : `${n} ${n === 1 ? 'round' : 'rounds'} of changes`
const daysText = ([a, b]) => rtl() ? `من ${a} إلى ${b} ${b > 10 ? 'يوم' : 'أيام'} عمل` : `${a} to ${b} working days`
const comma = () => rtl() ? '، ' : ', '
const lineName = l => (l.page ? `${t('Page')}: ` : '') + t(l.name) + (l.count > 1 ? `${comma()}${pagesText(l.count)}` : '')
const picked = () => WEBSITES.find(w => w.id === s.site)

const list = (name, items) => html`<h4>${t(name)}</h4><ul>${items.map(i => html`<li>${t(i)}</li>`)}</ul>`
const note = (title, items) => html`<details class="note" name="scope"><summary>${t(title)}</summary><ul>${items.map(i => html`<li>${t(i)}</li>`)}</ul></details>`
const more = o => o.needs ? note('What needs a quote', o.needs) : o.included && html`<details name="scope"><summary>${t('What’s included')}<span class="sr">: ${t(o.name)}</span></summary>${list('Included', o.included)}${list('Not included', o.not)}<p>${t('Usually takes')} ${daysText(o.days)}</p></details>`
const option = (type, name, o, on, price) => html`<div class="pick"><label class="option"><input type="${type}" name="${name}" value="${o.id}" ${on ? html`checked` : ''}><span class="what"><b>${t(o.name)}</b>${o.about && html`<small>${t(o.about)}</small>`}</span><span class="price" data-price="${name}-${o.id}">${price}</span></label>${more(o)}</div>`
const group = (id, title, hint, body) => html`<fieldset id="${id}"><legend>${t(title)}</legend>${hint && html`<p class="hint">${hint}</p>`}${body}</fieldset>`

function pagesHint() {
  const w = picked(), more = w.most - w.pages
  return (w.pages === 1 ? t('One page is included.') : t('The home page and four more are included.')) + ' ' + (rtl() ? `يمكنك إضافة ${plural(more, 'صفحة', 'صفحتين', 'صفحات', 'صفحة', 'صفحة')}.` : `You can add ${more} more.`)
}
function drawChoices() {
  const w = picked()
  render($('choices'), html`${w && html`
    ${group('languages', 'Which language?', '', html`<div class="chips">${LANGUAGES.map(([id, name]) => html`<label class="chip"><input type="radio" name="language" value="${id}" ${s.language === id ? html`checked` : ''}><span>${t(name)}<i data-price="language-${id}"></i></span></label>`)}</div><p class="hint under">${t('A second language is SAR 150 for each page.')} ${t(SECOND.included[0])}. ${t('You send the text in both languages.')}</p>`)}
    ${group('pages', 'Which pages?', pagesHint(), html`${note('How are extra pages priced?', PAGE_PRICES)}${PAGES.map(p => option('checkbox', 'pages', p, s.pages.includes(p.id), ''))}`)}
    ${group('extras', 'Do you need booking or inquiries?', t('A WhatsApp button and a map are already included.'), addons(s).map(a => option('checkbox', 'add', a, s.add.includes(a.id), plus(a.price))))}`}
    ${s.site && html`<fieldset id="you"><legend>${t('About your project')}</legend>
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

// the brief as plain text, for WhatsApp, email and copying. It carries the scope too, so what was agreed is written down.
const scope = l => [l.about && l.page && `  ${t(l.about)}`, l.included && `  ${t('Included')}: ${l.included.map(t).join(rtl() ? '؛ ' : '; ')}`, l.not && `  ${t('Not included')}: ${l.not.map(t).join(rtl() ? '؛ ' : '; ')}`].filter(Boolean)
function message() {
  const w = picked(), row = (name, value) => value && `${t(name)}: ${value}`
  return [
    t('Hi Fahad, here is my website brief.'),
    (w ? [t('The scope and prices, as Fahad’s site shows them:'), ...lines(s).flatMap(l => [`- ${lineName(l)}: ${money(l.price)}`, ...scope(l)]), row('Estimated price', money(total(s))), row('Usually takes', `${daysText(days(s))} ${t('once I have your content')}`)] : [`- ${t(QUOTE.name)}: ${t('Request a quote')}`]).join('\n'),
    [w && row('Language', t(LANGUAGES.find(([id]) => id === s.language)[1])), w && row('Pages', [t('Home'), ...PAGES.filter(p => s.pages.includes(p.id)).map(p => t(p.name))].join(comma())), row('Business name', s.name.trim()), sample && row('Sample I liked', t(sample))].filter(Boolean).join('\n'),
    s.note.trim() && row('Note', s.note.trim()),
    w && [`${t('Not included in the price')}:`, ...ALWAYS_NOT.map(i => `- ${t(i)}`)].join('\n'),
    w && [`${t('Good to know, from Fahad’s site')}:`, ...GOOD_TO_KNOW.map(i => `- ${t(i)}`)].join('\n'),
    w && t('This is a preliminary estimate. The scope, timeline and final quote are confirmed after you review it.'),
  ].filter(Boolean).join('\n\n')
}
const wa = () => `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(message())}`
const LONGEST = 2000 // Chrome on Windows drops longer email links without a word
const letter = body => `mailto:${EMAIL}?subject=${encodeURIComponent([t('Website brief'), s.name.trim()].filter(Boolean).join(': '))}&body=${encodeURIComponent(body.replaceAll('\n', '\r\n'))}`
// a brief that is too long for an email link is copied instead, and the draft says where to paste it
const mail = () => { const all = letter(message()); return all.length <= LONGEST ? { href: all } : { href: letter(`${t('Hi Fahad, here is my website brief.')}\n\n[${t('Paste the copied brief here')}]`), paste: true } }
function drawBrief() {
  const w = picked()
  render(brief.querySelector('.sum'), !s.site ? html`<p class="soft">${t('Pick a website to see its price.')}</p>` : !w ? html`<p class="total">${t('Request a quote')}</p><p class="soft">${t('Tell me what you need, and I will reply with a price.')}</p>` : html`
    <ul>${lines(s).map(l => html`<li><span>${lineName(l)}</span><span>${money(l.price)}</span></li>`)}</ul>
    <p class="total"><span>${t('Estimated price')}</span><b>${money(total(s))}</b></p><p class="soft">${t('I’ll confirm the scope, timeline, and final quote after reviewing your brief.')}</p>
    <p>${t('Usually takes')} ${daysText(days(s))} ${t('once I have your content')}</p>`)
  render(brief.querySelector('.covered'), html`${w && html`<h3>${t('Included')}</h3><p>${[pagesText(Math.max(pageCount(s), 1)), editsText(w.edits), t('phone layout'), t('WhatsApp button'), t('map and hours'), t('social links'), ...(w.google ? [t('set up for Google')] : [])].join(comma())}</p>
    <h3>${t('Not included')}</h3><ul>${ALWAYS_NOT.map(i => html`<li>${t(i)}</li>`)}</ul><h3>${t('Good to know')}</h3><ul>${GOOD_TO_KNOW.map(i => html`<li>${t(i)}</li>`)}</ul>`}`)
  brief.querySelector('.send').hidden = !s.site; brief.querySelector('.note').hidden = !w
  render(foot, s.site ? html`<p>${w && html`<small>${t('Estimated price')}</small>`}<b>${w ? money(total(s)) : t('Request a quote')}</b></p><a href="#brief">${t('See the brief')}</a>` : html``); foot.hidden = !s.site
  links()
}
const links = () => { brief.querySelector('[data-wa]').href = wa(); brief.querySelector('[data-mail]').href = mail().href }

function draw() {
  document.title = `${t('Website estimate')} | ${t('Fahad Al-Bassam')}`
  const home = inThisLanguage('/'), back = sample ? [t(sample), `${home}#files/designs/${from}`] : [t('Freelancing'), `${home}#about/freelancing`]
  $('crumbs').setAttribute('aria-label', t('Fahad Al-Bassam'))
  render($('crumbs'), html`<ol><li><a class="me" href="${home}">${t('Fahad Al-Bassam')}</a></li><li><a class="back" href="${back[1]}">${back[0]}</a></li><li aria-current="page">${t('Website estimate')}</li></ol>`)
  render(form, html`<h1>${t('What does your website need?')}</h1><p class="lead">${t('Pick what you need and see an estimated price. Then send it to me, and I will reply to you.')}</p>
    ${group('sites', 'What are we making?', '', [...WEBSITES, QUOTE].map(w => option('radio', 'site', w, s.site === w.id, w.price ? money(w.price) : t('Request a quote'))))}<div id="choices"></div>`)
  render(brief, html`<h2>${t('Your brief')}</h2><div class="sum" role="status"></div><details class="note"><summary>${t('What’s covered, and good to know')}</summary><div class="covered"></div></details>
    <div class="send"><h3>${t('Send me your project brief')}</h3><a class="main" data-wa target="_blank" rel="noopener">${t('Send by WhatsApp')}</a><div><a class="see" data-mail>${t('Send by email')}</a><button type="button" class="see" data-copy>${t('Copy brief')}</button></div><p class="said" role="status"></p>
    <p class="soft">${t('Nothing is sent until you press send in WhatsApp or your email.')}</p></div>`)
  drawChoices(); refresh()
}

form.addEventListener('submit', e => e.preventDefault())
form.addEventListener('change', e => {
  const { name, value, checked } = e.target
  if (name === 'site') { s = choose(s, value); drawChoices() } else if (name === 'language') s = { ...s, language: value }
  else if (name === 'pages') s = setPage(s, value, checked)
  else if (name === 'add') s = { ...s, add: checked ? [...s.add, value] : s.add.filter(x => x !== value) }
  else return
  refresh()
})
// the details share a name, so opening one closes the other. If that one was above, the page is moved so the one just pressed stays where it was.
form.addEventListener('click', e => { const pressed = e.target.closest('summary'); if (!pressed) return; const was = pressed.getBoundingClientRect().top; requestAnimationFrame(() => scrollBy({ top: pressed.getBoundingClientRect().top - was, behavior: 'instant' })) })
form.addEventListener('input', e => { if (['name', 'note'].includes(e.target.name)) { s = { ...s, [e.target.name]: e.target.value }; links() } })
brief.addEventListener('click', async e => {
  const letterLink = e.target.closest('[data-mail]'), b = e.target.closest('[data-copy]')
  if (letterLink && mail().paste) { const said = brief.querySelector('.said'); try { await navigator.clipboard.writeText(message()); said.textContent = t('Your brief is copied. Paste it into the email.') } catch { said.textContent = t('This brief is too long for an email link. Press Copy brief, then paste it into the email.') } return }
  if (!b) return
  try { await navigator.clipboard.writeText(message()) } catch { prompt(t('Copy brief'), message()); return } // the clipboard can be blocked
  b.textContent = t('Copied'); b.setAttribute('aria-live', 'polite'); setTimeout(() => { b.textContent = t('Copy brief') }, 2000)
})
// The brief stays in view beside the form, without a scroll bar of its own. When it is taller than the window it moves with the page until its end shows, and stays there.
const settle = () => brief.style.setProperty('--top', `${Math.min(24, innerHeight - brief.offsetHeight - 24)}px`)
new ResizeObserver(settle).observe(brief); addEventListener('resize', settle)
languageButton($('lang')); onLanguage(draw); draw()
