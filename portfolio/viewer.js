// One picture as large as it needs to be to read it. On a phone it is wider than the screen and can be moved around.
import './viewer.css'
import { html, render } from './html.js'
import { t, rtl } from './i18n.js'
import { large } from './picture-paths.js'
import SHAPES from './pictures.json'

const ARABIC = /-ar-|(sample-|mockhub-new-)(?!.*-en\.)/ // screens in Arabic are read from the right, so they start there

export function pictureViewer() {
  const box = document.createElement('dialog'); box.className = 'viewer'; document.body.append(box)
  let all = [], at = 0, back = null
  function show(i) {
    at = i; const [src, name] = all[at], [w, h] = SHAPES[src]
    box.querySelector('.sheet img').src = large(src); box.querySelector('.sheet img').alt = name
    const sheet = box.querySelector('.sheet'); sheet.classList.toggle('tall', h > w); sheet.style.setProperty('--shape', w / h); sheet.scrollTop = 0; const start = () => { sheet.scrollLeft = ARABIC.test(src) === rtl() ? 0 : (rtl() ? -1 : 1) * (sheet.scrollWidth - sheet.clientWidth) }; start(); box.querySelector('.sheet img').onload = start
    box.querySelector('.name').textContent = name; box.querySelector('.count').textContent = all.length > 1 ? `${at + 1} / ${all.length}` : ''
    for (const b of box.querySelectorAll('[data-step]')) { b.hidden = all.length < 2; b.disabled = !all[at + +b.dataset.step] }
  }
  box.addEventListener('click', e => { const step = e.target.closest('[data-step]'); if (step) show(at + +step.dataset.step); else if (e.target === box || e.target.closest('[data-shut]')) box.close() })
  box.addEventListener('keydown', e => { // sideways keys follow the direction of the page
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key] * (rtl() ? -1 : 1)
    if (step && all[at + step] && !e.target.closest('.sheet')) { e.preventDefault(); show(at + step) }
  })
  box.addEventListener('close', () => { back?.focus({ preventScroll: true }) })
  return {
    isOpen: () => box.open,
    close() { back = null; if (box.open) box.close() },
    open(pictures, i, from) {
      all = pictures; back = from; box.setAttribute('aria-label', t('Picture'))
      render(box, html`<div class="tools-row"><button data-shut>${t('Close')}</button><span class="count" dir="ltr"></span><button data-step="-1">${t('Previous')}</button><button data-step="1">${t('Next')}</button></div><div class="sheet" tabindex="0"><img></div><p class="name" aria-live="polite"></p>`)
      box.showModal(); show(i)
    },
  }
}
