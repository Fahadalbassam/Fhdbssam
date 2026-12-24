// Anything lying on the page can be picked up and put somewhere else. space.js decides where things belong; this only moves them away from there.
// moved remembers how far each thing was taken from its place, in the order they were touched, so the last one lies on top.
const START = 6 // px before a press counts as picking something up, so a click stays a click

export function draggable(root, { moved, picked, bounds, placed }) {
  let held = null, dragged = false
  const drop = () => {
    if (!held) return
    const { el, id, on } = held; held = null
    if (!on) return
    if (el.hasPointerCapture(id)) el.releasePointerCapture(id)
    el.classList.remove('held')
  }
  root.addEventListener('dragstart', e => e.preventDefault()) // links and pictures have a drag of their own
  root.addEventListener('pointerdown', e => {
    dragged = false
    if (e.button || !e.isPrimary || held) return
    const el = picked(e.target); if (!el) return
    const from = moved.get(el) ?? { x: 0, y: 0 }
    held = { el, id: e.pointerId, sx: e.clientX, sy: e.clientY, from, trail: [], on: false }
  })
  root.addEventListener('pointermove', e => {
    if (held?.id !== e.pointerId) return
    const dx = e.clientX - held.sx, dy = e.clientY - held.sy, { el } = held
    if (!held.on) {
      if (Math.hypot(dx, dy) < START) return
      held.on = dragged = true; el.setPointerCapture(e.pointerId); el.classList.add('held'); held.limits = bounds(el)
    }
    held.trail.push([e.timeStamp, dx, dy]); while (e.timeStamp - held.trail[0][0] > 90) held.trail.shift()
    set({ x: held.from.x + dx, y: held.from.y + dy })
  })
  function set({ x, y }) {
    const { el, limits: [left, top, right, bottom] } = held
    moved.delete(el); moved.set(el, { x: Math.min(right, Math.max(left, x)), y: Math.min(bottom, Math.max(top, y)) }); placed(el)
  }
  root.addEventListener('pointerup', e => {
    if (held?.id !== e.pointerId) return
    if (held.on) { // it slides on a little in the direction it was thrown
      const { el, trail } = held, [t, x, y] = trail[0], [, x1, y1] = trail.at(-1), ms = Math.max(16, e.timeStamp - t), now = moved.get(el)
      el.classList.remove('held'); set({ x: now.x + (x1 - x) / ms * 130, y: now.y + (y1 - y) / ms * 130 })
    }
    drop()
  })
  root.addEventListener('pointercancel', drop)
  root.addEventListener('click', e => { if (dragged && e.detail) { dragged = false; e.preventDefault(); e.stopPropagation() } }, { capture: true }) // letting go is not a click
  return { drop }
}
