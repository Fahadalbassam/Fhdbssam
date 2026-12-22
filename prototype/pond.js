// The opening: two koi circle the moon's reflection. A drop falls on it, and the moonlight spreads until it is the white page.
// The splash startles the koi: they bolt, circle wide over the page and come back to a small pond that stays there. Pressing the pond plays it backwards: the koi swim out while the page's light gathers into the moon again.
import './pond.css'
import '@fontsource/aref-ruqaa/arabic-700.css'
import '@fontsource/great-vibes/latin-400.css'
import { asciiWater } from './pond-ascii.js'
import { koi, swimTo, ringTrail, leaf, lotus, tone } from './koi.js'
import { t, rtl, onLanguage } from './i18n.js'

const SEEN = 'pond-seen', WAIT = 7 // seconds before the drop falls by itself
const RISE = 3.4 // seconds from the page back to the night
const LAND = .62, HOME = 4.7, FLOW = 150 // after the drop starts falling: it lands, the koi are home. FLOW: steps of the waves per second
const NAMES = { ar: { word: 'فهد', font: '700 100px "Aref Ruqaa"', bold: 0, tall: .6 }, en: { word: 'Fahad', font: '400 100px "Great Vibes"', bold: .62, tall: .46 } }
const { min, max, sin, cos, PI, round, hypot } = Math
const ease = (a, b, x) => { const v = min(1, max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v) }
const mix = (a, b, u) => a + (b - a) * u
const burst = u => u ** 1.4 * (1 - u) ** 2.6 / .075 // how far a startled fish strays from its ring
const LEAVES = [[.03, .93, .085, .4], [.115, 1.02, .07, 2], [.2, .955, .042, 5], [.965, .06, .09, 2.6], [.885, -.02, .06, 1], [.985, .27, .045, 4], [.43, .06, .035, 3.4], [.60, .95, .03, 1.2]]

export function openingPond(root, bar) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const pool = document.createElement('button'), small = document.createElement('canvas'), still = asciiWater(small, { paper: true })
  if (!still) return
  pool.id = 'pool'; pool.type = 'button'; pool.append(small); document.body.insertBefore(pool, root.nextSibling)
  let spot, ring = { angle: -.6 }, trails = [], stroke = 0, clock = 0, frame = 0, last = 0, show = null, own = 1, leaving = false

  // Both sheets share one grid of whole screen pixels. That is what lets the small pond take over without a single character changing.
  function type() {
    const W = innerWidth, dpr = min(3, devicePixelRatio || 1), w = max(5, round((W >= 900 ? min(7, max(3.9, W / 360)) : 3.4) * dpr))
    return [w, round(w * 1.72), dpr]
  }
  // where the pond rests on the page; space.js works it out together with the folders and the CV
  function place() {
    const { axis, waterline, width } = root.pondLayout, [kw, kh, dpr] = type(), cw = kw / dpr, ch = kh / dpr, cols = round(width * 1.12 / cw), rows = round(width * .94 / ch), w = cols * cw, h = rows * ch
    const left = round(((rtl() ? root.clientWidth - axis : axis) - w / 2) / cw), top = round((root.offsetTop + waterline - h / 2) / ch)
    spot = { x: left * cw + w / 2, y: top * ch + h / 2, w, h, size: width, left, top, cols, rows }
    Object.assign(pool.style, { width: w + 'px', height: h + 'px', left: left * cw + 'px', top: top * ch + 'px' })
    still.resize(cols, rows, [kw, kh, dpr]); if (!show) { seed(home()); drawPool() }
  }
  const home = () => ({ x: spot.x, y: spot.y, a: spot.size * .34, b: spot.size * .25, length: spot.size * .5 }) // the sheet is larger than the ring, so no fin ever reaches its edge
  const seed = r => { trails = [0, 1].map(i => ringTrail(r, ring.angle + i * PI)) }
  function steer(r, keep = 1.3) { trails.forEach((trail, i) => { const g = ring.angle + i * PI; swimTo(trail, r.x + r.a * cos(g), r.y + r.b * sin(g), r.length * keep) }) }
  function swim(water, length, dt, wake, left = 0, top = 0) { // left and top: where this sheet of water lies in the window
    water.pen.save(); water.pen.translate(-left, -top)
    const pair = ['light', 'dark'].map((kind, i) => koi(water.pen, { trail: trails[i], length, time: stroke + i * 1.7, kind }))
    water.pen.restore()
    for (const { head, tail } of pair) { water.poke(head[0] - left, head[1] - top, length * .07, -3.3 * dt * wake); water.poke(tail[0] - left, tail[1] - top, length * .06, 6 * dt * wake * sin(stroke * 4.2)) }
  }
  function drawPool(dt = 0) { still.clear(); swim(still, home().length, dt, .5, spot.x - spot.w / 2, spot.y - spot.h / 2); still.render({ time: clock, own: ease(0, 1, own) }) }

  // Phones colour their own bars from the page's background, so it follows the water at the edges of the screen.
  const tint = document.querySelector('meta[name=theme-color]')
  function dusk(on) { if (document.documentElement.classList.toggle('night', on) === dusk.on) return; dusk.on = on; tint?.setAttribute('content', on ? '#030609' : '#ffffff') }
  function leave() { // the glints fade, then the full sheet of water takes the fish over exactly where they are
    if (show || leaving || calm.matches) return
    leaving = true; still.poke(spot.w / 2, spot.h / 2, spot.size * .14, 1.2); wake()
  }

  function start(back = false) {
    if (show || calm.matches) return
    const layer = document.createElement('div'), canvas = document.createElement('canvas'), water = asciiWater(canvas); if (!water) return
    layer.id = 'opening'; layer.append(canvas)
    const button = (cls, act) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.onclick = e => { e.stopPropagation(); act() }; layer.append(b); return b }
    const skip = button('skip', stop), lang = button('tongue', () => document.getElementById('lang').click()), enter = button('enter', fall)
    show = { layer, canvas, water, age: 0, fell: null, hit: false, splash: [], inked: 0, rise: back ? 0 : null }
    show.label = () => { skip.textContent = t('Skip'); lang.textContent = rtl() ? 'English' : 'العربية'; lang.lang = rtl() ? 'en' : 'ar'; enter.textContent = t('Touch the water'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', t('Two koi circling the reflection of the moon')) }
    show.label(); document.body.append(layer); root.inert = bar.inert = pool.inert = true; pool.classList.add('under')
    canvas.addEventListener('webglcontextlost', stop)
    layer.addEventListener('click', fall)
    layer.addEventListener('wheel', e => { if (!e.ctrlKey) { e.preventDefault(); if (e.deltaY > 0) fall() } }, { passive: false })
    let from; layer.addEventListener('touchstart', e => { from = e.touches[0].clientY }, { passive: true })
    layer.addEventListener('touchmove', e => { if (from - e.touches[0].clientY > 24) fall() }, { passive: true })
    let was; layer.addEventListener('pointermove', e => { // a hand trailing in the water
      if (was && hypot(e.clientX - was[0], e.clientY - was[1]) < 9) return
      was = [e.clientX, e.clientY]; water.poke(...was, 20, .22)
    })
    if (back) { const from = still.part(0, 0, spot.cols, spot.rows); layer.classList.add('rising'); stage(true); show.water.take(from, spot.left, spot.top, spot.cols, spot.rows); play(0) } else { stage(); dusk(true) }
    wake()
    for (const { font, word } of Object.values(NAMES)) document.fonts.load(font, word) // a canvas does not ask for its fonts itself
  }
  function stage(keep = false) {
    const W = innerWidth, H = innerHeight, wide = W >= 900 && W > H, [kw, kh, dpr] = type(), cell = kw / dpr
    const a = wide ? min(W * .165, H * .32) : min(W * .33, H * .22)
    Object.assign(show, { W, H, wide, cell, x: wide ? spot.x : W / 2, y: H * (wide ? .5 : .62), a, b: a * .82, moon: a * 1.24 })
    if (!keep) { seed({ x: show.x, y: show.y, a, b: show.b, length: a * 1.45 }); if (show.rise !== null) show.rise = RISE; show.layer.classList.remove('rising') }
    show.water.resize(Math.ceil(W / cell), Math.ceil(H / (kh / dpr)), [kw, kh, dpr])
  }
  const fall = () => { if (show && show.fell === null && !(show.rise < RISE && show.rise !== null)) { show.fell = show.age; show.layer.classList.add('falling') } }

  // The koi are home once their heads are; their bodies still trail in from the page. So the page is handed back first,
  // and the full sheet of water stays, touching nothing, until both fish lie wholly inside the small pond.
  function release() {
    show.home = true; show.layer.style.pointerEvents = 'none'; root.inert = bar.inert = false
    for (const b of show.layer.querySelectorAll('button')) b.hidden = true
    try { sessionStorage.setItem(SEEN, '1') } catch { /* blocked storage only means it plays again */ }
  }
  function inside() {
    const { length } = home(), room = length * .32 // the reach of a fin
    return trails.every(trail => {
      let far = 0
      return trail.every(([x, y], i) => {
        if (i) far += hypot(x - trail[i - 1][0], y - trail[i - 1][1])
        return far > length * 1.1 || (Math.abs(x - spot.x) < spot.w / 2 - room && Math.abs(y - spot.y) < spot.h / 2 - room)
      })
    })
  }
  const restage = () => { if (show?.home) finish(); else if (show) stage() }
  function finish(arrived = false) {
    if (!show) return
    const { layer, water, canvas } = show; canvas.removeEventListener('webglcontextlost', stop); show = null
    if (arrived) { still.carryOn(water.part(spot.left, spot.top, spot.cols, spot.rows)); own = 0 } else { seed(home()); own = 1 }
    drawPool(); dusk(false); layer.remove(); water.drop(); root.inert = bar.inert = pool.inert = false; pool.classList.remove('under')
    try { sessionStorage.setItem(SEEN, '1') } catch { /* blocked storage only means it plays again */ }
    wake()
  }
  const stop = () => finish()

  function name(pen, dt) { // the letters lie on the water, so waves bend them
    const { W, H, wide, x, a, cell } = show, { word, font, bold, tall: most } = NAMES[rtl() ? 'ar' : 'en'], room = wide ? (rtl() ? W - (x + a * 1.52) : x - a * 1.52) - W * .055 : W * .88
    if (!document.fonts.check(font, word)) return
    show.inked = min(1, show.inked + dt * 1.4)
    pen.font = font; pen.textAlign = 'center'; pen.textBaseline = 'alphabetic'
    const m = pen.measureText(word), tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, wideAs = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, k = min(room / wideAs, H * (wide ? most : .22) / tall)
    const cx = wide ? (rtl() ? W - W * .055 - wideAs * k / 2 : W * .055 + wideAs * k / 2) : W / 2, cy = wide ? H * .48 : H * .2
    pen.save(); pen.globalAlpha = show.inked; pen.translate(cx, cy); pen.scale(k, k); const left = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, shine = pen.createLinearGradient(-wideAs / 2, 0, wideAs / 2, 0), near = wide ? (rtl() ? 0 : 1) : .5
    shine.addColorStop(near, tone(1, 0, 0)); shine.addColorStop(wide ? 1 - near : 0, tone(.66, 0, 0)); if (!wide) shine.addColorStop(1, tone(.66, 0, 0)) // brightest on the side of the moon
    pen.fillStyle = pen.strokeStyle = shine; pen.lineWidth = max(.01, cell * bold * (wide ? 1.35 : .45) / k); pen.lineJoin = 'round' // hairlines need some body to be seen in characters
    const down = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; pen.strokeText(word, left, down); pen.fillText(word, left, down); pen.restore()
  }

  function play(dt) {
    const s = show, { water, W, H } = s, { pen } = water, rising = s.rise !== null && s.rise < RISE
    if (rising) { s.rise += dt; if (s.rise >= RISE) s.layer.classList.remove('rising') } else s.age += dt
    if (s.fell === null && s.age > WAIT) fall()
    const τ = s.fell === null ? -1 : s.age - s.fell
    // One unbroken curve: their ring bursts open where the drop lands, then winds in to the pond while they shrink to its size.
    // Going back it is the same curve with its ends swapped.
    const u = rising ? min(1, s.rise / RISE) : min(1, max(0, (τ - LAND) / (HOME - LAND))), flee = burst(u), in_ = rising ? 1 - ease(0, .9, u) : ease(.12, 1, u), o = home()
    const size = (from, to) => from * (to / from) ** in_, now = { x: mix(s.x, o.x, in_), y: mix(s.y, o.y, in_), a: size(s.a, o.a) + flee * W * (s.wide ? .4 : .62), b: size(s.b, o.b) + flee * H * (s.wide ? .4 : .3), length: size(s.a * 1.45, o.length) }
    ring.angle += dt * (mix(.55, .5, in_) + 1.25 * flee); stroke += dt * (1 + 1.6 * flee); steer(now)

    if (τ > LAND && !s.hit) {
      s.hit = true
      for (let i = 0; i < 18; i++) { const g = i / 18 * 2 * PI + (i % 3) * .3, v = s.a * (.7 + (i * 7 % 5) * .22); s.splash.push({ g, v, life: .38 + (i * 3 % 4) * .09 }) }
    }
    water.flow(dt * FLOW)

    water.clear()
    for (const [u, v, r, turn] of LEAVES) leaf(pen, (rtl() ? 1 - u : u) * W, v * H + sin(clock * .7 + u * 9) * 3, r * min(W * .8, H * 1.2), turn + sin(clock * .3 + v * 9) * .05)
    const flower = min(W, H) * .12; lotus(pen, (rtl() ? .915 : .085) * W, H * .87, flower, .3 + sin(clock * .3) * .04)
    if (!rising || s.rise > 1.4) name(pen, dt)
    swim(water, now.length, dt, mix(1, .5, in_) * (1 - .75 * flee ** .5)) // a bolting fish would otherwise churn away the rings
    if (τ >= 0 && τ < LAND) { // the drop, falling faster and faster
      const u = τ / LAND, y = mix(-H * .1, s.y, u * u), tail = H * .5 * u, w = s.cell * 1.9
      pen.strokeStyle = tone(0, 0, 0); pen.lineWidth = w * 4; pen.beginPath(); pen.moveTo(s.x, y - tail * .7); pen.lineTo(s.x, y + w); pen.stroke()
      const g = pen.createLinearGradient(0, y - tail, 0, y); g.addColorStop(0, tone(1, 0, 0, 0)); g.addColorStop(1, tone(1, 0, 0)); pen.fillStyle = g
      pen.beginPath(); pen.moveTo(s.x, y - tail); pen.quadraticCurveTo(s.x + w * .5, y - w * 3, s.x + w, y); pen.arc(s.x, y, w, 0, PI); pen.quadraticCurveTo(s.x - w * .5, y - w * 3, s.x, y - tail); pen.fill()
    }
    if (s.hit) for (const d of s.splash) {
      const u = (τ - LAND) / d.life; if (u > 1) { if (!d.done) { d.done = true; water.poke(s.x + cos(d.g) * d.v * d.life, s.y + sin(d.g) * d.v * d.life * .85, s.cell * 3.2, .35) } continue }
      const r = d.v * d.life * u; pen.fillStyle = tone(1, 0, .9); pen.beginPath(); pen.arc(s.x + cos(d.g) * r, s.y + sin(d.g) * r * .85, s.cell * (.6 + .5 * sin(u * PI)), 0, 7); pen.fill()
    }
    const far = hypot(max(s.x, W - s.x), max(s.y, H - s.y)) + 80, go = ease(1.05, 3.5, τ)
    const ebb = rising ? ease(.1, RISE - .3, s.rise) : 1
    const front = ebb < 1 ? mix(far + 520, -60, ebb) : τ < 1.05 ? -1e4 : mix(-60, far + 520, go * (.35 + .65 * go))
    dusk(front < max(s.y, H - s.y) + 100)
    water.render({ time: clock, moon: [s.x, s.y, s.moon * (1 + .1 * ease(LAND, 1.1, τ))], front, fade: s.rise === null ? ease(0, 1.6, s.age) : 1, drop: [s.x, s.y, max(0, τ - LAND), s.a * .3] })

    if (τ > HOME && !s.home) release()
    if (s.home && inside()) finish(true)
  }

  function tick(dt) { clock += dt; if (show) play(dt); else { ring.angle += dt * .5; stroke += dt; own = leaving ? max(0, own - dt / .3) : min(1, own + dt / 1.6); steer(home(), 3); still.flow(dt * FLOW); drawPool(dt); if (leaving && own === 0) { leaving = false; start(true) } } }
  function loop(at) {
    frame = 0; const gap = (at - last) / 1000
    if (!show && (calm.matches || root.classList.contains('opened'))) return
    last = at; tick(min(.05, gap))
    frame = requestAnimationFrame(loop)
  }
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(loop) } }

  addEventListener('keydown', e => {
    if (!show || show.home) return
    if (e.key === 'Escape') finish()
    else if (['ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key) && e.target.tagName !== 'BUTTON') { e.preventDefault(); fall() }
  })
  pool.addEventListener('pointermove', e => { const r = pool.getBoundingClientRect(); still.poke(e.clientX - r.left, e.clientY - r.top, spot.size * .05, .16) })
  pool.addEventListener('click', leave)
  const label = () => { pool.setAttribute('aria-label', t('Play the opening again')); pool.title = t('Play the opening again'); show?.label() }
  label(); onLanguage(() => { label(); restage() })
  root.addEventListener('pondlayout', () => { place(); restage() })
  addEventListener('hashchange', () => { leaving = false; finish(); wake() })
  calm.addEventListener('change', () => { if (calm.matches) finish(); wake() })
  place()
  let seen = false; try { seen = sessionStorage.getItem(SEEN) } catch { /* see finish() */ }
  if (!seen && !location.hash && !calm.matches) start(); else wake()
  if (import.meta.env.DEV) window.pondTest = { start, leave, fall, finish, run(seconds, step = 1 / 60) { cancelAnimationFrame(frame); frame = 1; for (let i = 0; i < seconds / step; i++) tick(step); return show && { age: show.age, fell: show.fell } } }
}
