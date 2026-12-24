// The opening: a side bag with a name tag. Pressed, or left alone for a moment, it tips over and space.js spills everything out of it.
import './bag.css'
import { t, rtl } from './i18n.js'
import { html, render } from './html.js'

const WAIT = 2200 // how long it stands before it falls by itself
export const LANDS = 560 // from the push until it hits the floor

export function sideBag(onPush) {
  const el = document.createElement('button'); el.type = 'button'; el.id = 'bag'; el.onclick = onPush
  let playing = [], wobble = null
  const label = () => {
    el.setAttribute('aria-label', t('Open the bag'))
    render(el, html`<svg viewBox="0 0 260 300" aria-hidden="true">
      <path class="strap" d="M30 128C-22 -84 282 -84 230 128"/>
      <rect class="inside" x="26" y="92" width="208" height="60" rx="20"/>
      <rect class="body" x="20" y="108" width="220" height="180" rx="26"/>
      <path class="seam" d="M34 262H226"/>
      <path class="flap" d="M20 130Q20 104 46 104H214Q240 104 240 130V186Q240 214 212 214H48Q20 214 20 186Z"/>
      <path class="clip" d="M62 190h20v44a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7zM178 190h20v44a7 7 0 0 1-7 7h-6a7 7 0 0 1-7-7z"/></svg>
      <span class="nametag">${t('Fahad Al-Bassam')}</span>`)
  }
  label(); document.body.append(el)
  const move = (target, frames, options) => { const a = target.animate(frames, { fill: 'both', ...options }); playing.push(a); return a }
  return {
    label,
    stand() { // resolves once it has waited long enough
      move(el, [{ transform: 'translateY(-24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' })
      wobble = el.animate([{ rotate: '0deg' }, { rotate: '0deg', offset: .55 }, { rotate: '-1.6deg', offset: .68 }, { rotate: '1.4deg', offset: .8 }, { rotate: '-.7deg', offset: .91 }, { rotate: '0deg' }], { duration: WAIT }) // a little wobble says it can be pushed
      return wobble.finished
    },
    mouth() { // where things come out while it lies on its side, in the window
      const w = el.offsetWidth, h = el.offsetHeight, way = rtl() ? -1 : 1
      return { x: innerWidth / 2 + way * (w / 2 - h * .5 + h * .62), y: el.offsetTop + h - w * .5 }
    },
    fall() {
      const way = rtl() ? -1 : 1, h = el.offsetHeight, lie = (turn, slide) => ({ transform: `translateX(${-way * slide * h}px) rotate(${way * turn}deg)` })
      el.disabled = true; wobble?.cancel()
      move(el, [
        { ...lie(0, 0), easing: 'ease-out' }, { ...lie(-7, 0), offset: .08, easing: 'cubic-bezier(.6,0,1,.7)' },
        { ...lie(90, .5), offset: .28, easing: 'ease-out' }, { ...lie(83, .51), offset: .35, easing: 'ease-in' }, { ...lie(90, .52), offset: .42 },
        { ...lie(90, .52), offset: .8, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: `translate(${-way * .52 * h}px, ${h}px) rotate(${way * 90}deg)` },
      ], { duration: LANDS / .28 })
      const at = { delay: LANDS * .8, duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' }
      move(el.querySelector('.flap'), [{ transform: 'none' }, { transform: 'scaleY(-.62)' }], at)
      for (const part of el.querySelectorAll('.clip, .nametag')) move(part, [{ opacity: 1 }, { opacity: part.matches('.clip') ? 0 : 1 }], { ...at, duration: 120 })
    },
    remove() { wobble?.cancel(); for (const a of playing) a.cancel(); playing = []; el.remove() },
  }
}
