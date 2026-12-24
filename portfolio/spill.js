// How things come out of the bag. It lies on its back and is seen from above, so the page is the floor: everything shoots out of the opening,
// slides across it, slows down and lies there until it is put in its place. Every path is worked out as one continuous line and handed to
// the browser as transform keyframes, so the graphics card plays it and nothing on the page can make it stutter.
const STEP = 20 // ms between the points of a path; the browser fills in the rest
const clamp = u => Math.min(1, Math.max(0, u)), mix = (a, b, u) => a + (b - a) * u, smooth = u => u * u * (3 - 2 * u)
const spring = (ms, stiff, swing) => { const s = ms / 1000; return 1 - Math.exp(-stiff * s) * (Math.cos(swing * s) + stiff / swing * Math.sin(swing * s)) }

// a look is where the middle of a thing is, its scale and its turn; w and h are its own size
const css = ({ x, y, scale, turn, seen = 1 }, [w, h]) => ({ transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)}) translate(${-w / 2}px, ${-h / 2}px)`, opacity: seen })
function play(el, size, start, length, look) {
  const count = Math.ceil(length / STEP)
  return el.animate(Array.from({ length: count + 1 }, (_, i) => css(look(length * i / count), size)), { delay: start, duration: length, fill: 'both' })
}
const blend = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), scale: mix(a.scale, b.scale, u), turn: mix(a.turn, b.turn, u) })

// weight: how long friction takes to stop it. It leaves the opening a little above the floor, so it is slightly larger until it touches down
const slide = ({ from, spot, spin, weight }) => t => {
  const gone = 1 - Math.exp(-t / weight), up = clamp(t / 420)
  return { x: mix(from.x, spot.x, gone), y: mix(from.y, spot.y, gone), scale: spot.scale * mix(.3, 1, smooth(clamp(t / 260))) * (1 + .3 * up * (1 - up)), turn: spot.turn + spin * Math.exp(-t / weight / 1.15), seen: clamp(t / 60) }
}

export function toPlace(el, size, { start, back, home, ...path }) { // slides out, then glides to its place
  const lie = slide(path), hold = back - start, HOME = 1000
  return play(el, size, start, hold + HOME, t => t <= hold ? lie(t) : t >= hold + HOME ? home : blend(lie(t), home, spring(t - hold, 7, 4.5)))
}
export function toFolder(el, size, { start, back, over, into, ...path }, tuck) { // slides out, then swoops over its folder and drops in
  const lie = slide(path), hold = back - start, SWOOP = 560
  const swoop = play(el, size, start, hold + SWOOP, t => {
    if (t <= hold) return lie(t)
    const u = clamp((t - hold) / SWOOP), e = smooth(u), a = lie(t), bend = { x: mix(a.x, over.x, .8), y: Math.min(a.y, over.y) - 30 }, q = 1 - e
    return { x: q * q * a.x + 2 * q * e * bend.x + e * e * over.x, y: q * q * a.y + 2 * q * e * bend.y + e * e * over.y, scale: mix(a.scale, over.scale, smooth(clamp(u * 1.15))), turn: mix(a.turn, 0, smooth(u)) }
  })
  const drop = swoop.finished.then(() => { tuck(); return play(el, size, 0, 240, t => blend({ ...over, turn: 0 }, { ...into, turn: 0 }, smooth(t / 240))) })
  return { swoop, drop }
}
