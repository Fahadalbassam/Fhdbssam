// The folder desktop on the PC screen in the room.
// It is all one space: a folder's files spread out above it, and a file grows into view from where it sits.
import { FOLDERS } from './content.js'
import { t, rtl, onLanguage, fileCount } from './i18n.js'
import { html, render } from './html.js'
import { small, large } from './picture-paths.js'

const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const picture = (f, size = small) => f.img ? html`<img src="${size(`/art/files/${f.img}.jpg`)}" alt="">` : f.pic ? html`<img src="${size(f.pic)}" alt="">` : f.logo ? html`<img class="logo" src="${size(f.logo)}" alt="">` : f.mark
export function mountFolders(root, onChange = () => {}) {
  root.classList.add('desk')
  const sheet = document.createElement('article'); sheet.className = 'sheet'; sheet.hidden = true
  let open = null, from = null // the open folder, and the file card the sheet grew from
  let intro, items
  function build() { // again whenever the language changes, keeping the same folder open
  render(root, html`<header><h1>${t('Fahad Al-Bassam')}</h1><p>${t('Computer science student, Dammam')}</p></header>`)
  intro = root.firstChild; from = null; sheet.hidden = true
  items = FOLDERS.map(([name, color, files], i) => {
    const b = document.createElement('button')
    b.className = 'folder'; b.style.setProperty('--c', color)
    render(b, html`<span class="art"><i class="tab"></i><i class="back"></i><i class="paper p2"></i><i class="paper"></i><i class="front"></i></span><b>${t(name)}</b><small>${fileCount(files.length)}</small>`)
    b.onclick = e => { e.stopPropagation(); set(open === i ? null : i) }
    const list = document.createElement('ul'); list.setAttribute('aria-label', t(name))
    const cards = files.map(f => {
      const li = document.createElement('li'); li.className = 'file'
      render(li, html`<button><span class="thumb" style="background:${f.bg ?? '#fff'}">${picture(f)}</span><span class="words"><b>${t(f.title)}</b><span>${t(f.tag)}</span></span></button>`)
      li.firstChild.onclick = e => { e.stopPropagation(); show(f, li) }
      list.append(li); return li
    })
    root.append(b, list)
    return { b, list, cards }
  })
  root.append(sheet)
  settle()
  }
  const settle = () => { root.classList.add('jump'); layout(); void root.offsetWidth; root.classList.remove('jump') } // place everything without animating
  const put = (el, x, y, scale = 1, turn = 0) => { el.style.transform = `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${scale})` }
  function layout() {
    const W = root.clientWidth, H = root.clientHeight; if (!W || !H) return
    const wide = W >= 560, fw = wide ? Math.min(190, W * 0.17, H * 0.3) : Math.min(132, W * 0.38), fh = fw * 0.8 + 50
    root.classList.toggle('narrow', !wide)
    items.forEach(({ b, list, cards }, i) => {
      const on = open === i, n = cards.length
      let x, y
      const mirror = (left, width) => rtl() ? W - left - width : left // Arabic runs from the right
      if (wide) { x = (i + 0.5) * W / 4 - fw / 2; y = H - fh }
      else if (on) { x = (W - fw) / 2; y = H - fh }
      else { x = (i % 2 + 0.5) * W / 2 - fw / 2; y = H - fh * (i < 2 ? 2 : 1) - (i < 2 ? 14 : 0) }
      x = mirror(x, fw)
      b.style.width = fw + 'px'; put(b, x, y, open === null || on ? 1 : 0.94)
      b.classList.toggle('on', on); b.classList.toggle('away', open !== null && !on); b.setAttribute('aria-expanded', on)
      list.classList.toggle('on', on)
      const cols = wide ? (n > 4 ? Math.ceil(n / 2) : n) : (n > 4 ? 2 : 1), rows = Math.ceil(n / cols)
      const room = y - 18, gap = wide ? 16 : 10
      const w = Math.min(wide ? 270 : W, (W - gap * (cols - 1)) / cols), h = Math.min(wide ? 250 : cols > 1 ? 130 : 104, (room - gap * (rows - 1)) / rows)
      const span = w * cols + gap * (cols - 1), left = Math.min(Math.max(x + fw / 2 - span / 2, 0), W - span), top = (room - h * rows - gap * (rows - 1)) / 2 // above its own folder
      cards.forEach((c, k) => {
        c.style.width = w + 'px'; c.style.height = h + 'px'
        c.classList.toggle('row', !wide && cols === 1); c.classList.toggle('small', rows > 1 && cols > 1)
        c.style.transitionDelay = on ? `${k * 35}ms` : '0ms'
        const col = k % cols, row = Math.floor(k / cols)
        on ? put(c, left + (rtl() ? cols - 1 - col : col) * (w + gap), top + row * (h + gap), 1, wide ? [-1.2, 0.9, -0.6, 1.1][k % 4] : 0) : put(c, x + fw / 2 - w / 2, y + fw * 0.4 - h / 2, 0.3, (k - (n - 1) / 2) * 6)
      })
    })
    intro.classList.toggle('away', open !== null)
  }
  const changed = () => onChange(open === null ? null : FOLDERS[open][0])
  function set(i) { if (from) hide(); open = i; layout(); changed() }
  function grow(back) { // between the card's place and the full space
    const a = from.getBoundingClientRect(), b = root.getBoundingClientRect()
    const k = b.width / root.offsetWidth // the whole desktop may be scaled to fit a monitor
    const small = { transform: `translate(${(a.left - b.left) / k}px, ${(a.top - b.top) / k}px) scale(${a.width / b.width}, ${a.height / b.height})`, opacity: 0 }, full = { transform: 'none', opacity: 1 }
    sheet.getAnimations().forEach(x => x.cancel())
    return sheet.animate(back ? [full, small] : [small, full], { duration: still ? 0 : back ? 240 : 380, easing: 'cubic-bezier(.2,.9,.25,1)' })
  }
  function reach(on) { items.forEach(({ b, list }) => { b.inert = !on; list.inert = !on }) }
  function show(f, card) {
    from = card
    const visual = f.bands ? html`<div class="bands">${f.bands.map(([n, s]) => html`<div><span>${t(n)}</span><i style="--s:${s / 9}"></i><b>${s.toFixed(1)}</b></div>`)}</div>` : f.shots ? html`<div class="shots">${f.shots.slice(0, 2).map(([src, name]) => html`<img src="${large(src)}" alt="${t(name)}">`)}</div>` : picture(f, large)
    render(sheet, html`<div class="visual" style="background:${f.bg ?? '#e9e4dc'}">${visual}</div><div class="about"><h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p><p>${t(f.text)}</p>${f.points.length > 0 && html`<ul>${f.points.map(p => html`<li>${t(p)}</li>`)}</ul>`}${f.link && html`<a href="${f.link[1]}" target="_blank" rel="noopener noreferrer">${t(f.link[0])}</a>`}</div><button class="shut" aria-label="${t('Close file')}">&times;</button>`)
    sheet.setAttribute('aria-label', t(f.title)); sheet.hidden = false; reach(false); grow(false)
    const shut = sheet.querySelector('.shut'); shut.onclick = hide; shut.focus({ preventScroll: true })
  }
  function hide() {
    const card = from; reach(true)
    grow(true).finished.then(() => { sheet.hidden = true }, () => {}) // rejected only when another file opens first
    from = null; card.firstChild.focus({ preventScroll: true })
  }
  sheet.onclick = e => e.stopPropagation()
  root.onclick = () => { if (open !== null) set(null) }
  build(); onLanguage(build)
  new ResizeObserver(settle).observe(root)
  return { close: () => from ? hide() : set(null), settle, reset: () => { if (from) { from = null; sheet.hidden = true; reach(true) } open = null; settle(); changed() }, get open() { return open !== null } }
}
