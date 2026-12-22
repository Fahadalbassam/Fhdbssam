// Two koi. Colours are data for pond-ascii.js: tone(brightness at night, vermilion, darkness on paper).
const { sin, cos, PI, min, max, hypot, atan2 } = Math
export const tone = (night, red, day, alpha = 1) => `rgba(${night * 255}, ${red * 255}, ${day * 255}, ${alpha})`
const GIRTH = [[0, .1], [.02, .4], [.06, .62], [.13, .82], [.22, .97], [.32, 1], [.45, .92], [.6, .68], [.74, .4], [.84, .25]]
const girth = s => { const i = max(1, GIRTH.findIndex(([at]) => at >= s)), [a, u] = GIRTH[i - 1], [b, v] = GIRTH[i]; return u + (v - u) * min(1, (s - a) / (b - a)) }
const LOOK = {
  light: { body: tone(.96, 0, .13), rim: tone(.62, 0, 1), fin: tone(.68, 0, .24, .95), ray: tone(.98, 0, .72), back: tone(1, 0, .5), scale: tone(.7, 0, .5), eye: tone(.02, 0, 1), patch: tone(.92, 1, .72) },
  dark: { body: tone(.03, 0, .97), rim: tone(.62, 0, 1), fin: tone(.5, 1, .5, .95), ray: tone(.9, 1, .85), back: tone(.3, 0, .6), scale: tone(.42, 0, .55), eye: tone(.7, 0, .1) },
}

// A trail is the path a fish has just swum, newest point first. Its body lies along it, so any turn looks natural.
export function swimTo(trail, x, y, keep) {
  trail[0] = [x, y]
  if (trail.length < 2 || hypot(x - trail[1][0], y - trail[1][1]) > 2) trail.unshift([x, y])
  let far = 0, i = 1; for (; i < trail.length && far < keep; i++) far += hypot(trail[i][0] - trail[i - 1][0], trail[i][1] - trail[i - 1][1])
  trail.length = i
}
export function ringTrail({ x, y, a, b, length }, angle) { // as if it had always swum this ring
  return Array.from({ length: 80 }, (_, i) => { const th = angle - i / 79 * length * 1.4 / min(a, b); return [x + a * cos(th), y + b * sin(th)] })
}
// A wave runs along the body from head to tail.
export function koi(pen, { trail, length, time, kind }) {
  const look = LOOK[kind], half = length * .112, N = 30, path = [], spine = []
  for (let i = 0, j = 1, from = 0; i <= N; i++) { // even steps back along the trail
    const want = i / N * length; let p = trail[j - 1], q = trail[j], d = hypot(q[0] - p[0], q[1] - p[1])
    while (from + d < want && j < trail.length - 1) { from += d; j++; p = q; q = trail[j]; d = hypot(q[0] - p[0], q[1] - p[1]) }
    const u = d ? (want - from) / d : 0; path.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u])
  }
  for (let i = 0; i <= N; i++) {
    const s = i / N, wave = length * (.004 + .06 * s * s) * sin(time * 4.2 - s * 5.4), p = path[max(0, i - 2)], q = path[min(N, i + 2)], d = hypot(q[0] - p[0], q[1] - p[1]) || 1
    spine.push([path[i][0] + (p[1] - q[1]) / d * wave, path[i][1] + (q[0] - p[0]) / d * wave])
  }
  const at = s => { // a point on the spine, the way it faces, and its left-hand side
    const f = min(N - .001, max(0, s * N)), i = Math.floor(f), u = f - i, p = spine[i], q = spine[i + 1], d = hypot(q[0] - p[0], q[1] - p[1]) || 1
    return { x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u, dx: (p[0] - q[0]) / d, dy: (p[1] - q[1]) / d }
  }
  const side = (s, out) => { const p = at(s); return [p.x - p.dy * out, p.y + p.dx * out] }
  pen.save(); pen.lineJoin = pen.lineCap = 'round'
  // a fin is a fan of rays with a rounded, slightly ragged edge
  const fan = (root, way, spread, reach, rays) => {
    const tips = Array.from({ length: rays }, (_, i) => { const u = i / (rays - 1), g = way + (u - .5) * spread, r = reach(u); return [root[0] + cos(g) * r, root[1] + sin(g) * r] })
    pen.beginPath(); pen.moveTo(...root); tips.forEach((p, i) => { const q = tips[i + 1]; q ? pen.quadraticCurveTo(...p, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2) : pen.lineTo(...p) }); pen.closePath(); pen.fillStyle = look.fin; pen.fill()
    pen.strokeStyle = look.ray; pen.lineWidth = length * .007
    for (const p of tips) { pen.beginPath(); pen.moveTo(...root); pen.lineTo(root[0] + (p[0] - root[0]) * .94, root[1] + (p[1] - root[1]) * .94); pen.stroke() }
  }
  const back = s => { const p = at(s); return atan2(-p.dy, -p.dx) }
  for (const j of [-1, 1]) {
    fan(side(.21, j * half * .85), back(.21) - j * (.95 + .22 * sin(time * 2.1 + j)), .95, u => length * (.2 - .07 * u * (j > 0 ? 1 : 1)), 6)
    fan(side(.55, j * half * .62), back(.55) - j * (.62 + .12 * sin(time * 2.1 + 2)), .7, () => length * .095, 4)
    fan(side(.83, 0), back(.9) - j * .3 + .28 * sin(time * 4.2 - 5.6), .62, u => length * (j > 0 ? .2 + .12 * (1 - u) : .2 + .12 * u), 7) // tail
  }
  const outline = grow => {
    pen.beginPath()
    for (let i = 0; i <= 26; i++) { const s = i / 26 * .84; pen.lineTo(...side(s, girth(s) * half * grow)) }
    for (let i = 26; i >= 0; i--) { const s = i / 26 * .84; pen.lineTo(...side(s, -girth(s) * half * grow)) }
    pen.closePath()
  }
  outline(1.12); pen.strokeStyle = tone(0, 0, 0); pen.lineWidth = length * .035; pen.stroke() // a thin shadow lifts it off the bright water
  outline(1); pen.fillStyle = look.body; pen.fill(); pen.save(); pen.clip()
  if (look.patch) {
    pen.fillStyle = look.patch
    for (const [s, off, long, wide] of [[.095, 0, .038, .5], [.29, .4, .075, .72], [.39, .05, .05, .8], [.6, -.35, .06, .8], [.76, .1, .025, .9]]) { const p = side(s, off * half); pen.beginPath(); pen.ellipse(...p, length * long, half * wide, back(s), 0, 7); pen.fill() }
  }
  pen.fillStyle = look.scale // rows of scales, offset like roof tiles
  for (let r = 0; r < 15; r++) for (let k = -2; k <= 2; k++) {
    const s = .25 + r * .037, out = (k + (r % 2) / 2) * half * .38; if (Math.abs(out) > girth(s) * half * .86) continue
    if (look.patch && (r + k) % 2) continue
    pen.beginPath(); pen.arc(...side(s, out), length * .0062, 0, 7); pen.fill()
  }
  pen.restore()
  outline(1); pen.strokeStyle = look.rim; pen.lineWidth = length * .009; pen.stroke()
  pen.beginPath(); for (let s = .3; s < .66; s += .03) pen.lineTo(...side(s, 0)); pen.strokeStyle = look.back; pen.lineWidth = length * .013; pen.stroke() // back fin
  pen.fillStyle = look.eye; for (const j of [-1, 1]) { pen.beginPath(); pen.arc(...side(.075, j * half * .5), length * .0105, 0, 7); pen.fill() }
  pen.strokeStyle = look.rim; pen.lineWidth = length * .006; for (const j of [-1, 1]) { const p = side(.01, j * half * .3), g = back(.01) + PI + j * .7; pen.beginPath(); pen.moveTo(...p); pen.lineTo(p[0] + cos(g) * length * .035, p[1] + sin(g) * length * .035); pen.stroke() } // whiskers
  pen.restore()
  return { head: side(.1, 0), tail: side(.95, 0) }
}
export function leaf(pen, x, y, r, turn) { // a lily pad, seen from above
  pen.beginPath(); pen.moveTo(x, y); pen.arc(x, y, r, turn + .22, turn + 2 * PI - .22); pen.closePath()
  pen.fillStyle = tone(.13, 0, 0); pen.fill(); pen.strokeStyle = tone(.4, 0, 0); pen.lineWidth = max(1.5, r * .05); pen.stroke()
  pen.strokeStyle = tone(.24, 0, 0); for (let i = 1; i < 9; i++) { const g = turn + .22 + i * (2 * PI - .44) / 9; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + cos(g) * r * .86, y + sin(g) * r * .86); pen.stroke() }
}
export function lotus(pen, x, y, r, turn) {
  for (const [n, out, wide, light] of [[7, 1, .3, .42], [6, .68, .26, .75], [4, .38, .2, 1]]) for (let i = 0; i < n; i++) {
    pen.save(); pen.translate(x, y); pen.rotate(turn + i / n * 2 * PI + out); pen.beginPath(); pen.moveTo(0, 0); pen.quadraticCurveTo(r * out * .5, -r * wide * 1.5, r * out, 0); pen.quadraticCurveTo(r * out * .5, r * wide * 1.5, 0, 0)
    pen.fillStyle = tone(light, 0, 0); pen.fill(); pen.strokeStyle = tone(.15, 0, 0); pen.lineWidth = r * .07; pen.stroke(); pen.restore()
  }
  pen.beginPath(); pen.arc(x, y, r * .13, 0, 7); pen.fillStyle = tone(.95, 1, 0); pen.fill()
}
