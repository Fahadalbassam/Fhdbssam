// The opening: a messenger bag with my name on its keychain, standing still. A click or a scroll down tips it onto its back, and space.js spills everything out of it.
// It was modelled and rendered in Blender, so here it is only pictures drawn one after another.
import './bag.css'
import { t } from './i18n.js'
import { FRONTS, SET } from './bag-front.js'

// 60 pictures a second while it falls and opens, 30 while it barely moves at either end
const TIMES = Array.from({ length: 121 }, (_, i) => i).filter(i => (i >= 40 && i <= 114) || i % 2 === 0).map(i => i * 1000 / 60)
const FALL = TIMES.length, W = 960, H = 816 // how many pictures, and the size they were made at
export const LANDS = 1560 // from the push until it lies on its back with the flap far enough open
export const PULLED = LANDS + 1000 // when everything is out and lying on the ground, and the bag is pulled away
// The outline of the bag's front, below its opening, for each of the last pictures: what is still inside is behind it. The first LIP points are the edge of the opening.
const LIP = 9, OPEN = FALL - FRONTS.length, lying = FRONTS.at(-1)

const file = async (src, priority = 'high') => { const r = await fetch(src, { priority }); if (!r.ok) throw new Error(`${src}: ${r.status}`); return r.blob() }
const AHEAD = 12 // opened pictures are large, so only the next few are kept open; the browser opens them off to the side, never in the way of the motion

export function messengerBag(onPush) {
  const el = document.createElement('button'), canvas = document.createElement('canvas'), pen = canvas.getContext('2d')
  const front = document.createElement('div'), cover = document.createElement('canvas'), brush = cover.getContext('2d') // the front is drawn once more, above whatever comes out
  const words = document.createElement('span'); el.type = 'button'; el.id = 'bag'; el.append(canvas, words); front.id = 'bag-front'; front.append(cover); document.body.append(el, front)
  const size = canvas.clientWidth * devicePixelRatio > 640 ? 'large' : 'small', k = size === 'small' ? .5625 : 1 // no sharper than the screen can show
  canvas.width = cover.width = W * k; canvas.height = cover.height = H * k; pen.imageSmoothingQuality = 'high'
  // the bag stands there at full sharpness; while it moves nobody can tell, so the fall is always the light set
  let type = 'avif' // half the size of webp, but iPhones before iOS 16 cannot open it
  const picture = (i, priority) => file(`/bag/${i ? 'small' : size}/f${String(i).padStart(3, '0')}.${type}?${SET}`, priority)
  const done = new AbortController(), { signal } = done
  let playing = [], frame = 0, pushed = false
  const label = () => { words.textContent = t('Open the bag') }
  label()
  const move = (frames, options) => { const a = el.animate(frames, { fill: 'both', ...options }); playing.push(a); return a }
  function drawFront(img, outline) {
    brush.clearRect(0, 0, cover.width, cover.height); brush.save(); brush.beginPath()
    for (const [x, y] of outline) brush.lineTo(x * cover.width, y * cover.height)
    brush.clip(); brush.drawImage(img, 0, 0, cover.width, cover.height); brush.restore()
  }
  const everyFrame = draw => { cancelAnimationFrame(frame); let start; const step = now => { start ??= now; if (draw(now - start) !== false) frame = requestAnimationFrame(step) }; frame = requestAnimationFrame(step) }

  const blobs = [], keep = priority => i => picture(i, priority).then(b => { blobs[i] = b })
  const all = Array.from({ length: FALL }, (_, i) => i), early = all.filter(i => i % 2 === 0 || i === FALL - 1), late = all.filter(i => !early.includes(i))
  const standing = () => keep()(0).then(() => createImageBitmap(blobs[0]))
  const first = standing().catch(() => { type = 'webp'; return standing() })
  // every other picture is enough to fall with, so a slow connection never waits for all of them; the ones between arrive after and are used if they made it
  const enough = first.then(() => Promise.all(early.slice(1).map(keep())))
  const loaded = enough.then(() => Promise.allSettled(late.map(keep('low'))))
  loaded.catch(() => {}) // handled where it is used
  // the pictures of the fall are opened a few at a time, and the first few already while it stands, so nothing has to start in a hurry
  const open = new Map(), asked = new Set(); let shown = -1
  const prepare = upTo => { for (let i = shown + 1; i <= Math.min(upTo, FALL - 1); i++) if (blobs[i] && !asked.has(i)) { asked.add(i); createImageBitmap(blobs[i]).then(b => { if (i > shown && !signal.aborted) open.set(i, b); else b.close() }, () => {}) } }
  enough.then(() => prepare(AHEAD), () => {})
  const push = () => { if (pushed) return; pushed = true; el.classList.add('pushed'); canvas.animate([{ transform: 'none' }, { transform: 'scale(1.02, .96)', easing: 'ease-out' }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); onPush() } // it gives under the finger at once, also while it is still loading
  function listen() {
    el.addEventListener('click', push, { signal })
    addEventListener('wheel', e => { if (e.deltaY > 0) push() }, { signal, passive: true })
    addEventListener('keydown', e => { if (['ArrowDown', 'PageDown', 'End'].includes(e.key)) push() }, { signal })
    let from = null
    addEventListener('touchstart', e => { from = e.touches[0].clientY }, { signal, passive: true })
    addEventListener('touchmove', e => { if (from !== null && from - e.touches[0].clientY > 24) push() }, { signal, passive: true })
  }
  return {
    label, enough, loaded,
    async stand() { // appears once its first picture is there
      const img = await first; if (signal.aborted) return
      pen.drawImage(img, 0, 0); listen()
      move([{ transform: 'translateY(-24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' })
    },
    lies() { // where its front and its opening are on the page once it lies there
      const r = canvas.getBoundingClientRect(), xs = lying.map(p => r.left + p[0] * r.width), ys = lying.map(p => r.top + p[1] * r.height), lip = ys.slice(0, LIP)
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...lip), bottom: Math.max(...ys), mouth: { x: (xs[0] + xs[LIP - 1]) / 2, y: Math.max(...lip), wide: xs[LIP - 1] - xs[0] } }
    },
    fall() {
      el.disabled = true
      everyFrame(ms => {
        let due = Math.max(shown, 0); while (due < FALL - 1 && TIMES[due + 1] <= ms) due++
        let i = due; while (i > shown && !open.has(i)) i-- // the newest picture that is ready
        if (i > shown) { pen.clearRect(0, 0, canvas.width, canvas.height); pen.drawImage(open.get(i), 0, 0, canvas.width, canvas.height); if (i >= OPEN) drawFront(open.get(i), FRONTS[i - OPEN]); shown = i; for (const [n, b] of open) if (n <= i) { b.close(); open.delete(n) } }
        prepare(due + AHEAD); return shown < FALL - 1
      })
      // once it is empty it is pulled down off the page, and what fell out stays behind
      const gone = innerHeight - canvas.getBoundingClientRect().top + 40
      move([{ transform: 'none', easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: 'translateY(-7px)', offset: .16, easing: 'cubic-bezier(.55,0,.75,.6)' }, { transform: `translateY(${gone}px)` }], { delay: PULLED, duration: 760, fill: 'forwards' })
      playing.push(front.animate({ visibility: ['hidden', 'hidden'] }, { delay: PULLED, duration: 1, fill: 'forwards' })) // everything is out by now
    },
    remove() { done.abort(); cancelAnimationFrame(frame); for (const a of playing) a.cancel(); playing = []; el.remove(); front.remove() },
  }
}
