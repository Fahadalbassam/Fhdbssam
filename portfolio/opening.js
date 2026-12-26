// What the visitor sees while the room is not on the screen: that it is on its way, or that it could not open and what to do about it.
import { html, render } from './html.js'
import { t, onLanguage, inThisLanguage } from './i18n.js'

export const PORTFOLIO = import.meta.env.VITE_PORTFOLIO || '/portfolio.html' // where the portfolio lives: its own address once built, this server while working on it
const panel = document.getElementById('loading')
let state = 'waiting', part = 0
function draw() {
  panel.hidden = state === 'open'
  if (state === 'waiting') render(panel, html`<p>${t('Opening the room…')}</p><progress max="1" value="${part}" aria-label="${t('Opening the room…')}"></progress>`)
  if (state === 'stuck') {
    render(panel, html`<p>${t('Your browser could not show the room.')}</p><div><button>${t('Try again')}</button><a href="${PORTFOLIO}">${t('Open portfolio')}</a></div>`)
    panel.querySelector('button').onclick = () => location.reload()
  }
}
const become = next => { if (state !== next) { state = next; draw() } }
export const waiting = () => become('waiting'), opened = () => become('open'), stuck = () => become('stuck')
export const progress = share => { part = Math.max(part, share); const bar = panel.querySelector('progress'); if (bar) bar.value = part }
draw(); onLanguage(draw)
// my name in the corner leads back to the portfolio, from every place in the room and also while it is still loading
const home = document.getElementById('home'), sign = () => { home.href = inThisLanguage(PORTFOLIO); render(home, html`<b>${t('Fahad Al-Bassam')}</b> <span><i aria-hidden="true">&larr;</i> ${t('Back to portfolio')}</span>`) }
sign(); onLanguage(sign)

// A phone short of memory can close the page without a word and open it again. This note is taken away whenever the page is left normally,
// so finding it at the start means the last try died, and the room then opens in a lighter version.
const note = { get: () => { try { return sessionStorage.getItem('room-open') } catch { return null } }, set: on => { try { on ? sessionStorage.setItem('room-open', on) : sessionStorage.removeItem('room-open') } catch { /* blocked storage: it stays the full version */ } } }
export const light = !!note.get()
export const struggled = () => note.set('light') // it lost the graphics, so whatever happens next should be light
note.set(light ? 'light' : 'yes')
addEventListener('pagehide', () => { if (note.get() === 'yes') note.set('') })
addEventListener('pageshow', e => { if (e.persisted && !note.get()) note.set('yes') })
