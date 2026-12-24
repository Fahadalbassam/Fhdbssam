// The small koi pond on the page: two fish circling, drawn in text characters. A pointer stirs the water.
import './pond.css'
import { asciiWater } from './pond-ascii.js'
import { koi, swimTo, ringTrail } from './koi.js'
import { rtl } from './i18n.js'

const FLOW = 150 // steps of the waves per second
const { min, max, sin, cos, PI, round } = Math

export function koiPond(root) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const pool = document.createElement('div'), canvas = document.createElement('canvas'), water = asciiWater(canvas)
  if (!water) return
  pool.id = 'pool'; pool.setAttribute('aria-hidden', 'true'); pool.append(canvas); document.body.insertBefore(pool, root.nextSibling)
  let spot, angle = -.6, trails = [], stroke = 0, clock = 0, frame = 0, last = 0

  function type() { // a character's size in whole screen pixels, so it stays sharp
    const W = innerWidth, dpr = min(3, devicePixelRatio || 1), w = max(5, round((W >= 900 ? min(7, max(3.9, W / 360)) : 3.4) * dpr))
    return [w, round(w * 1.72), dpr]
  }
  // where the pond rests on the page; space.js works it out together with the folders and the CV
  function place() {
    const { axis, waterline, width } = root.pondLayout, [kw, kh, dpr] = type(), cw = kw / dpr, ch = kh / dpr, cols = round(width * 1.12 / cw), rows = round(width * .94 / ch), w = cols * cw, h = rows * ch
    const left = round(((rtl() ? root.clientWidth - axis : axis) - w / 2) / cw) * cw, top = round((root.offsetTop + waterline - h / 2) / ch) * ch
    spot = { x: w / 2, y: h / 2, size: width, a: width * .34, b: width * .25, length: width * .5 } // the sheet is larger than the ring, so no fin ever reaches its edge
    Object.assign(pool.style, { width: w + 'px', height: h + 'px', left: left + 'px', top: top + 'px' })
    water.resize(cols, rows, [kw, kh, dpr]); trails = [0, 1].map(i => ringTrail(spot, angle + i * PI)); draw()
  }
  function draw(dt = 0) {
    const { length } = spot
    water.clear()
    const pair = ['light', 'dark'].map((kind, i) => koi(water.pen, { trail: trails[i], length, time: stroke + i * 1.7, kind }))
    for (const { head, tail } of pair) { water.poke(...head, length * .07, -1.65 * dt); water.poke(...tail, length * .06, 3 * dt * sin(stroke * 4.2)) }
    water.render(clock)
  }
  function tick(dt) {
    clock += dt; stroke += dt; angle += dt * .5
    trails.forEach((trail, i) => { const g = angle + i * PI; swimTo(trail, spot.x + spot.a * cos(g), spot.y + spot.b * sin(g), spot.length * 3) })
    water.flow(dt * FLOW); draw(dt)
  }
  function loop(at) {
    frame = 0
    if (calm.matches || root.classList.contains('opened')) return
    const gap = (at - last) / 1000; last = at; tick(min(.05, gap))
    frame = requestAnimationFrame(loop)
  }
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop) } }
  const stir = (size, amount) => e => { const r = pool.getBoundingClientRect(); water.poke(e.clientX - r.left, e.clientY - r.top, spot.size * size, amount) }
  pool.addEventListener('pointermove', stir(.05, .16))
  pool.addEventListener('pointerdown', stir(.14, 1.2))
  root.addEventListener('pondlayout', place)
  addEventListener('hashchange', wake)
  calm.addEventListener('change', wake)
  place(); wake()
}
