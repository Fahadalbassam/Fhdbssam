// The portfolio: folders, files and the CV and the timeline all lie in one white space.
// Opening something never leaves the page. Every object gets a new place, and CSS springs carry it there.
// What is open lives in the address (#projects/regi), so the Back button and shared links work.
import { FOLDERS } from './content.js'
import { TOOLKIT } from './toolkit.js'
import { CV, EMAIL } from './cv.js'
import { cvPage, cvFile } from './cv-view.js'
import { TIMELINE } from './timeline.js'
import { messengerBag, LANDS, PULLED } from './bag.js'
import { toPlace, toFolder } from './spill.js'
import { draggable } from './drag.js'
import { t, rtl, onLanguage, fileCount } from './i18n.js'
import { html, render } from './html.js'
import { small, large, logo as mark } from './picture-paths.js'
import SHAPES from './pictures.json'

const mix = (a, b, u) => a + (b - a) * u
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const [hackathons, projects, ...others] = FOLDERS
const DATA = [hackathons, projects, TOOLKIT, ...others].map(([name, , files]) => ({ name, id: slug(name), files: files.map(f => ({ ...f, id: slug(f.title), src: f.img ? `/art/files/${f.img}.jpg` : f.pic ?? f.logo })) }))
const FOLDER = { w: 200, h: 160 }, A4 = { w: 794, h: 1123 } // drawn at this size, then scaled into place

// Pictures wait for their turn: what the opening shows comes first and the rest after it. The small version is enough until a file is large on the screen.
const img = (src, alt = '', cls = '') => html`<img class="${cls}" data-src="${small(src)}" data-large="${large(src)}" alt="${alt}">`
const icon = name => html`<img class="mini" data-src="${mark(name)}" alt="">`
const wake = el => { for (const i of el.querySelectorAll('img[data-src]')) { i.src = i.dataset.src; i.removeAttribute('data-src') } }
const outside = (label, href) => html`<a class="out" href="${href}" target="_blank" rel="noopener noreferrer">${t(label)}</a>`
const words = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p><p>${t(f.text)}</p>
  ${f.bands && html`<dl class="bands">${f.bands.map(([n, s]) => html`<div><dt>${t(n)}</dt><dd>${s.toFixed(1)}</dd></div>`)}</dl>`}
  ${f.points.length > 0 && html`<ul>${f.points.map(p => html`<li>${t(p)}</li>`)}</ul>`}${f.link && outside(...f.link)}`
const when = value => html`<time datetime="${value}">${new Intl.DateTimeFormat(rtl() ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'UTC', month: 'long' }).format(new Date(value + '-01T00:00:00Z'))}</time>`
const event = e => { const inside = html`${when(e.month)}<span><b>${t(e.title)}</b><small>${t(e.note)}</small></span>`; return html`<li>${e.href ? html`<a href="${e.href}">${inside}</a>` : html`<div>${inside}</div>`}</li>` }
const years = [...new Set(TIMELINE.map(e => e.month.slice(0, 4)))]
const timelinePage = () => html`<h2>${t('Timeline')}</h2>${years.map(y => html`<section><h3>${y}</h3><ol>${TIMELINE.filter(e => e.month.startsWith(y)).map(e => event(e))}</ol></section>`)}`
// several pictures: the front covers them until the file is open, then one is large and the rest are picked from below it
const SHOTS = { w: 600, h: 402 }
const shotsView = f => html`<div class="stage">${f.shots.map(([src, name], i) => img(src, t(name), i ? '' : 'on'))}</div>
  <div class="strip" style="--n:${Math.max(3, f.shots.length)}">${f.shots.map(([src, name], i) => html`<button data-shot="${i}" aria-pressed="${i === 0}" aria-label="${t(name)}">${img(src)}</button>`)}</div>
  <span class="cover ${f.logo ? 'mark' : ''}" style="background:${f.bg}">${img(f.src)}</span>`
const PROJECT = id => DATA.find(d => d.id === 'projects').files.find(f => f.id === id)
const toolsPage = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p>
  <ul class="tools">${f.tools.map(([name, logo, used]) => html`<li>${used ? html`<button data-used="${used.join(' ')}" aria-pressed="false">${tool(name, logo)}</button>` : html`<div>${tool(name, logo)}</div>`}</li>`)}</ul>
  ${f.also.length > 0 && html`<p class="also">${t('Also:')} ${f.also.map(a => t(a)).join(rtl() ? '، ' : ', ')}</p>`}
  ${f.tools.some(([, , used]) => used) && html`<p class="used" aria-live="polite">${t('Pick an underlined tool to see where I used it.')}</p>`}`
const tool = (name, logo) => html`<img data-src="${mark(logo)}" alt=""><span dir="ltr">${name}</span>`

export function mountSpace(root, crumbs) {
  let folders, intro, paper, cv, story, about, shut, save
  let now = read(), before = {}, rest
  const moved = new Map() // what the visitor has dragged, and how far from its place

  function read() {
    const [a, b] = location.hash.slice(1).split('/')
    if (a === 'cv' || a === 'timeline') return { sheet: a }
    const folder = DATA.find(d => d.id === a), file = folder?.files.find(f => f.id === b)
    return { folder, file }
  }
  const bar = crumbs.parentElement
  const parent = () => now.file ? '#' + now.folder.id : '#'

  function build() { // again whenever the language changes
    moved.clear()
    render(root, html`
      <section class="intro"><p>${t('Always learning,\nalways will be.')}</p>
        <div><a class="out mail" href="mailto:${EMAIL}"><bdi>${EMAIL}</bdi></a>${outside('GitHub', 'https://github.com/Fahadalbassam')}${outside('LinkedIn', 'https://www.linkedin.com/in/fahad-albassam-2a489727b/')}<a class="clock" href="#timeline" aria-label="${t('Timeline')}" title="${t('Timeline')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></a></div></section>
      ${DATA.map(d => html`
        <a class="folder" data-id="${d.id}"><svg viewBox="0 0 200 160" aria-hidden="true"><path d="M14 6H64C80 6 80 26 96 26H186Q200 26 200 40V146Q200 160 186 160H14Q0 160 0 146V20Q0 6 14 6Z"/></svg>
          ${d.files.slice(0, 3).map(f => html`<span class="peek" aria-hidden="true">${f.src ? img(f.src) : f.tools ? f.tools.slice(0, 4).map(([, logo]) => icon(logo)) : t(f.title)}</span>`)}
          <span class="front"><small>${fileCount(d.files.length)}</small><b>${t(d.name)}</b></span></a>
        <ul class="files" aria-label="${t(d.name)}">${d.files.map(f => html`<li>
          <article class="item ${f.src ? 'pic' : 'page'} ${f.shots ? 'shots' : f.logo ? 'logo' : ''}" tabindex="-1" aria-label="${t(f.title)}"><div class="body" tabindex="-1">${f.shots ? shotsView(f) : f.src ? img(f.src) : f.tools ? toolsPage(f) : words(f)}</div><a class="hit" href="#${d.id}/${f.id}" aria-label="${t(f.title)}, ${t(f.tag)}"></a></article>
          <p class="cap" aria-hidden="true"><b>${t(f.title)}</b><span>${t(f.tag)}</span></p></li>`)}</ul>`)}
      <article class="item page story" tabindex="-1" aria-label="${t('Timeline')}"><div class="body" tabindex="-1">${timelinePage()}</div></article>
      <article class="item page cv" tabindex="-1" aria-label="${t('CV')}"><div class="body" tabindex="-1" aria-label="${t('CV')}" role="document">${cvPage(rtl() ? CV.ar : CV.en)}</div><a class="hit" href="#cv" aria-label="${t('Open my CV')}"></a></article>
      <a class="save" href="${cvFile(rtl() ? 'ar' : 'en')}" download>${t('Download PDF')}</a>
      <aside class="about" tabindex="-1"></aside>
      <a class="shut" aria-label="${t('Close')}">&times;</a>`)
    intro = root.querySelector('.intro'); cv = root.querySelector('.cv'); story = root.querySelector('.story'); about = root.querySelector('.about'); shut = root.querySelector('.shut'); save = root.querySelector('.save')
    const tabs = root.querySelectorAll('.folder'), lists = root.querySelectorAll('.files')
    folders = DATA.map((data, i) => ({ data, tab: tabs[i], files: [...lists[i].children].map((li, k) => {
      return { data: data.files[k], li, item: li.querySelector('.item'), cap: li.querySelector('.cap'), hit: li.querySelector('.hit') }
    }) }))
    show()
    settle()
    if (bag) for (const el of [...folders.map(f => f.tab), ...samples().map(f => f.item)]) wake(el); else wake(root)
  }

  // x is measured from the side reading starts on, so Arabic mirrors by itself
  function pose({ x, y, w, scale = 1, turn = 0, seen = 1 }) {
    const left = rtl() ? root.clientWidth - x - w * scale : x
    return { transform: `translate(${left}px, ${y}px) rotate(${rtl() ? -turn : turn}deg) scale(${scale})`, opacity: seen }
  }
  function put(el, place, free = false) { // free: it may lie where the visitor left it
    places.set(el, { ...place, free }); draw(el)
  }
  const places = new WeakMap()
  function draw(el) {
    const place = places.get(el), off = place.free && moved.get(el), look = pose(place)
    if (off) look.transform = `translate(${off.x}px, ${off.y}px) ` + look.transform
    Object.assign(el.style, look); el.style.setProperty('--k', place.scale ?? 1)
    el.style.zIndex = off ? 6 + [...moved.keys()].indexOf(el) : ''
  }
  const size = (el, w, h) => { el.style.width = w + 'px'; el.style.height = h + 'px' }

  function frame() { const W = root.clientWidth, H = root.clientHeight, wide = W >= 900 && H >= 420, row = !wide && W > H * 1.15; return { W, H, wide, row, edge: wide ? 48 : 20 } }
  function measure() { // the size each file is drawn at: pictures keep their shape, pages are as long as their words
    const { W, H, wide, row, edge } = frame()
    root.classList.toggle('narrow', !wide); root.classList.toggle('row', row)
    const files = folders.flatMap(f => f.files), width = f => Math.min(f.tools ? 700 : 560, W - edge * 2)
    for (const { data: f, item } of files) if (!f.src) { item.style.width = width(f) + 'px'; item.style.height = 'auto' }
    for (const x of files) x.shape = !x.data.src ? { w: width(x.data), h: Math.min(Math.max(x.item.offsetHeight + 1, width(x.data) * (x.data.tools ? 0.68 : 0.8)), H - 24) } : x.data.shots ? SHOTS : x.data.logo ? { w: 480, h: 360 } : { w: 600, h: 600 * SHAPES[x.data.src][1] / SHAPES[x.data.src][0] }
    for (const { item, shape } of files) size(item, shape.w, shape.h)
    // the CV: a real A4 page on a computer; on a phone its words are set to the width of the screen
    paper = wide ? A4 : { w: W - 24, h: H - 12 }
    size(cv, paper.w, paper.h)
    const tw = Math.min(680, W - edge * 2); story.style.width = tw + 'px'; story.style.height = 'auto'; story.style.height = Math.min(story.offsetHeight + 1, H - 24) + 'px'
    intro.style.width = wide ? resting().cx - edge - 36 + 'px' : ''
  }
  // How things lie when nothing is open. The folders fill the free space as a neat block: every number of columns is tried,
  // and the one with the largest folders wins (the widest block, if several can). On a computer the CV stands beside the block, elsewhere it is the last cell of it.
  function resting() {
    const { W, H, wide, row, edge } = frame(), top = intro.offsetTop + intro.offsetHeight + (wide ? 28 : row ? 12 : 24)
    const low = wide ? edge : row ? 14 : 20, gap = row ? 12 : wide ? 24 : 16
    const ch = Math.min(H - 14 - low, W * 0.29 * A4.h / A4.w, 1000), cw = ch * A4.w / A4.h, cx = W - edge - 10 - cw
    const cells = DATA.length + (wide ? 0 : 1), room = { w: (wide ? cx - 44 : W - edge) - edge, h: H - top - low }
    let best = { s: 0 }
    for (let cols = 1; cols <= cells; cols++) {
      const lines = Math.ceil(cells / cols), s = Math.min(wide ? Math.max(1.25, W / 1150) : 1.6, (room.w - gap * (cols - 1)) / cols / FOLDER.w, (room.h - gap * (lines - 1)) / lines / FOLDER.h)
      if (s > best.s + 0.001 || (s > best.s - 0.001 && lines > 1)) best = { s, cols, lines }
    }
    const { s, cols, lines } = best, fw = FOLDER.w * s, fh = FOLDER.h * s
    const gx = cols > 1 ? Math.min(gap * 1.8, (room.w - fw * cols) / (cols - 1)) : 0, gy = lines > 1 ? Math.min(gap * 1.4, (room.h - fh * lines) / (lines - 1)) : 0
    const y0 = wide ? H - low - fh * lines - gy * (lines - 1) : top // on a computer the block stands on the floor, in line with the CV
    return { s, fw, fh, cs: cw / A4.w, ch, cx, cy: H - low - ch, cell: i => ({ x: edge + (i % cols) * (fw + gx), y: y0 + Math.floor(i / cols) * (fh + gy) }) }
  }
  function layout() {
    const { W, H, wide, row, edge } = frame()
    const { folder, file } = now, busy = file || now.sheet, reading = now.sheet === 'cv'

    // folders: at rest, or lined up along the bottom around the open one
    const count = DATA.length, home = resting(), top = wide ? 0 : intro.offsetTop + intro.offsetHeight
    const line = Math.min(1, wide ? Math.min((W - edge * 2 - (count - 1) * 20) / count / FOLDER.w, H * 0.3 / FOLDER.h) : Math.min((W - edge * 2 - 16) / 2 / FOLDER.w, (H - top) / (row ? 1.6 : 4.2) / FOLDER.h))
    const s = folder ? line : home.s, fw = FOLDER.w * s, fh = FOLDER.h * s, small = s * 0.6, active = DATA.indexOf(folder), step = FOLDER.w * small + 20
    const openTop = H - FOLDER.h * line - (wide ? 32 : 20)
    root.style.setProperty('--name', Math.max(20, Math.min(30, 13.5 / s)) + 'px'); root.classList.toggle('tiny', s < 0.62) // names stay readable on small folders
    const ahead = active * step + 8, after = (count - 1 - active) * step + 8 // room the closed ones need on each side
    const middle = wide ? Math.min(Math.max((W - fw) / 2, edge + ahead), W - edge - fw - after) : (W - fw) / 2
    rest = { s, fw, fh, places: [] }
    folders.forEach(({ tab }, i) => {
      let place
      if (!folder) place = home.cell(i)
      else {
        const d = i - active, x = d === 0 ? middle : d > 0 ? middle + fw + 28 + (d - 1) * step : middle - 8 + d * step
        place = { x, y: openTop + (d ? fh - FOLDER.h * small : 0), scale: d ? small : s, seen: d ? (wide ? 0.62 : 0) : 1 }
      }
      if (busy) { place.y = H + 60; place.seen = 0 }
      put(tab, rest.places[i] = { w: FOLDER.w, scale: s, ...place }, !folder && !busy); tab.inert = !!busy || (!wide && !!folder && i !== active) // what cannot be seen cannot be pressed
    })

    // files: inside their folder, spread out above it, or one of them opened up
    const gap = wide ? 24 : 14, capH = wide ? 50 : 42, head = 10, area = openTop - head - (wide ? 12 : 4)
    folders.forEach(({ data, files }, i) => {
      const on = data === folder, just = on && before.folder !== folder
      const shapes = files.map(f => f.shape)
      const even = !wide && !row, cols = wide ? (files.length > 4 ? Math.ceil(files.length / 2) : files.length) : row ? files.length : 2, rows = []
      files.forEach((f, k) => { (rows[Math.floor(k / cols)] ??= []).push(k) })
      const tall = Math.min(wide ? 300 : 210, (area - gap * (rows.length - 1)) / rows.length - capH)
      const column = (W - edge * 2 - gap) / 2 // phones use two even columns, so names have room
      const heights = rows.map(r => Math.min(tall, !even ? (W - edge * 2 - gap * (r.length - 1)) / r.reduce((sum, k) => sum + shapes[k].w / shapes[k].h, 0) : Math.max(...r.map(k => column * shapes[k].h / shapes[k].w))))
      let y = head + Math.max(0, (area - heights.reduce((a, h) => a + h + capH, gap * (rows.length - 1))) / 2)
      rows.forEach((r, n) => {
        let x = even ? edge : (W - r.reduce((sum, k) => sum + shapes[k].w / shapes[k].h * heights[n], gap * (r.length - 1))) / 2
        for (const k of r) {
          const { data: f, item, cap, li, hit } = files[k], { w } = shapes[k], h = !even ? heights[n] : Math.min(heights[n], column * shapes[k].h / w), scale = h / shapes[k].h, mine = f === file
          let place = { x, y: y + heights[n] - h, scale, turn: wide ? [-1.1, 0.8, -0.5, 1][k % 4] : 0 }
          if (!on) place = { x: (folder ? middle + fw / 2 : W / 2) - w * 0.05, y: openTop + fh * 0.3, scale: 0.1, turn: (k - (files.length - 1) / 2) * 8, seen: 0 }
          else if (mine) place = f.src ? picturePlace(shapes[k], frame()) : { x: (W - w) / 2, y: (H - shapes[k].h) / 2 }
          else if (busy) place = { ...place, y: y + 24, seen: 0 }
          for (const el of [item, cap]) el.style.transitionDelay = just ? `${k * 32}ms` : '0ms'
          put(item, { w, ...place }, on && !busy)
          cap.style.width = (even ? column : w * scale) + 'px'
          put(cap, { x, y: y + heights[n] + 9, w: even ? column : w * scale, seen: on && !busy ? 1 : 0 }, on && !busy)
          item.classList.toggle('open', mine); hit.hidden = mine
          li.inert = !on || (busy && !mine); item.firstElementChild.inert = !mine
          x += (even ? column : w * scale) + gap
        }
        y += heights[n] + capH + gap
      })
    })

    // the CV: a sheet of paper at rest, the same sheet at reading size when open
    const cs = wide ? home.cs : home.fw / paper.w, spot = home.cell(count); rest.cs = cs
    const full = root.offsetTop + H - 32 // the whole height of the window
    put(cv, rest.cv = { w: paper.w, ...reading ? { x: (W - paper.w) / 2, y: wide ? 16 - root.offsetTop : 6 }
      : { x: wide ? home.cx : spot.x, y: wide ? home.cy : spot.y, scale: cs, turn: wide ? 1.5 : 0, ...(folder || now.sheet) && (wide ? { x: W + 80, seen: 0 } : { y: H + 40, seen: 0 }) } }, !folder && !now.sheet)
    // on phones the resting CV is a card as tall as the folders, with its opening lines
    cv.style.height = (wide ? (reading ? Math.min(paper.h, full) : paper.h) : reading ? paper.h : home.fh / cs) + 'px'
    cv.classList.toggle('open', reading); cv.lastElementChild.hidden = reading
    cv.inert = !!folder || now.sheet === 'timeline'; cv.firstElementChild.inert = !reading
    save.classList.toggle('on', reading); save.inert = !reading

    // the timeline grows out of the headline's column
    const told = now.sheet === 'timeline', tw = story.offsetWidth, th = story.offsetHeight
    put(story, { w: tw, ...told ? { x: (W - tw) / 2, y: Math.max(8, (H - th) / 2 - 8) } : { x: edge, y: intro.offsetTop + intro.offsetHeight * 0.4, scale: 0.3, seen: 0 } })
    story.classList.toggle('open', told); story.inert = !told

    const alone = wide && reading // the CV gets the whole window, so the bar steps aside too
    bar.classList.toggle('away', alone); bar.inert = alone; root.classList.toggle('alone', alone)
    const nothing = !folder && !now.sheet
    intro.classList.toggle('away', !nothing); intro.inert = !nothing
    const panel = file?.src
    about.classList.toggle('on', !!panel); about.inert = !panel
    if (panel) about.style.top = wide || row ? '' : picturePlace(null, frame()).bottom + 'px'
    shut.classList.toggle('on', !!busy); shut.inert = !busy; shut.href = parent()
  }
  function picturePlace(shape, { W, H, wide, row, edge }) { // the picture's side of the space; the words take the rest
    const box = wide ? { x: edge, y: 24, w: W * 0.58 - edge, h: H - 72 } : row ? { x: edge, y: 8, w: W / 2 - edge, h: H - 24 } : { x: edge, y: 8, w: W - edge * 2, h: H * 0.36 }
    if (!shape) return { bottom: box.y + box.h + 12 }
    const scale = Math.min(box.w / shape.w, box.h / shape.h, wide ? 1.6 : 1)
    return { x: box.x + (box.w - shape.w * scale) / 2, y: box.y + (box.h - shape.h * scale) / 2, scale }
  }
  // the large version of what is open, put in once it has stopped moving, so it is never prepared in the middle of a motion
  async function sharpen({ item }) {
    const sharper = [...item.querySelectorAll('img[data-large]')].filter(i => !i.closest('.strip, .cover')).map(async i => {
      const big = new Image(); big.src = i.dataset.large; await big.decode()
      await Promise.allSettled(item.getAnimations().map(a => a.finished)); i.src = big.src; i.removeAttribute('data-large')
    })
    await Promise.allSettled(sharper) // without it the small one stays
  }
  function settle() { root.classList.add('jump'); measure(); layout(); void root.offsetWidth; root.classList.remove('jump') } // place everything without animating

  // The opening: a bag stands on the empty page until it is pressed or scrolled, then tips over. Everything in it falls out onto the ground, and is lifted to its place as the bag is pulled away.
  // It plays over the finished layout, so stopping it at any moment leaves the page exactly as it should be.
  const SEEN = 'bag-seen'
  const seen = () => { try { return sessionStorage.getItem(SEEN) } catch { return false } } // storage can be blocked
  let bag = null, falling = false, playing = []
  const samples = () => folders.flatMap(f => f.files.slice(0, frame().wide && f.files.length > 3 && f.data.id !== 'toolkit' ? 2 : 1).map(file => ({ ...file, home: folders.indexOf(f) })))
  function skip() {
    if (!bag) return
    for (const a of playing) a.cancel()
    wake(root); playing = []; bag.remove(); bag = null; falling = false; root.inert = false; root.classList.remove('waiting', 'unpacking')
    for (const el of [...folders.map(f => f.tab), ...folders.flatMap(f => f.files.map(x => x.item)), cv]) { el.classList.remove('thrown', 'filed'); el.style.zIndex = '' }
  }
  let ready = null // everything the opening shows has loaded
  // everything that will fly is drawn while the bag still stands, so the push itself has nothing left to prepare
  const prepare = () => { if (bag && !falling) for (const el of [...folders.map(f => f.tab), ...samples().map(f => f.item), cv]) el.classList.add('thrown') }
  const open = () => ready.then(spill, skip) // without its pictures there is nothing to play, so the page just opens
  function spill() {
    if (!bag || falling) return
    falling = true
    try { sessionStorage.setItem(SEEN, '1') } catch { /* it will play again next time, nothing else depends on it */ }
    const { W, H, wide, edge } = frame(), { s, fw, fh, places } = rest
    bag.fall()
    const lies = bag.lies(), { mouth } = lies, floor = lies.top - root.offsetTop, lip = mouth.y - root.offsetTop, side = x => rtl() ? W - x : x, way = rtl() ? -1 : 1
    const middle = ({ x, y, w, scale = 1, turn = 0 }, h) => { // where the middle of something is once it lies in its place
      const a = way * turn * Math.PI / 180, left = rtl() ? W - x - w * scale : x, dx = w * scale / 2, dy = h * scale / 2
      return { x: left + dx * Math.cos(a) - dy * Math.sin(a), y: y + dx * Math.sin(a) + dy * Math.cos(a), scale, turn: way * turn }
    }
    // each is let go as it lands, so the graphics card never has to redraw all of them in the same moment
    const land = (el, a, earlier) => { a.finished.then(() => { a.cancel(); earlier?.cancel(); el.classList.remove('thrown', 'filed') }, () => {}); return a }
    const thrown = el => { el.classList.add('thrown'); return el }, n = folders.length, work = samples()
    // nothing in the bag is larger than what fits through its opening and behind its front
    const fits = (scale, w, h) => Math.min(scale, mouth.wide * 0.74 / w, (lies.bottom - mouth.y) * 0.92 / h)
    // where things come to lie: on the ground around the opening like a fan, never on the bag and never on top of the headline
    const title = intro.firstElementChild, under = intro.offsetTop + title.offsetHeight + 12, titleEnd = edge + title.offsetWidth * (wide ? 0.62 : 1)
    const lying = (angle, reach, w, h, scale, turn) => {
      const tw = w * scale / 2, th = h * scale / 2, x = W / 2 + (W / 2 - edge - tw) * reach * Math.cos(angle)
      const high = x - tw < titleEnd ? under + th : 12 + th, clear = x - tw > lies.right + 24 || x + tw < lies.left - 90 // beside the bag, and past its strap
      const low = Math.max(high, Math.min(H - 16 - th, floor - 8 + (clear ? th * 0.7 : -th)))
      return { x: side(x), y: mix(low, high, Math.sin(angle) * reach), scale, turn: way * turn }
    }
    // it starts out of sight behind the bag's front, each on its own side of the opening, and comes up clear of the bag before it turns away
    const out = ({ x, y, scale }, w, h) => {
      const tall = h * scale, room = (mouth.wide * 0.86 - w * scale) / 2
      return { from: { x: mouth.x + Math.max(-1, Math.min(1, (x - mouth.x) / (W / 2))) * room, y: lip + tall / 2 + 4 }, over: Math.min(y, lip - tall * 1.7) }
    }
    const angleOf = (i, count) => Math.PI * (0.98 - 0.96 * i / (count - 1))

    // a paper on its way into a folder passes in front of the rows above it and behind its own folder
    const row = place => Math.round((place.y - places[0].y) / fh), depth = place => 10 + row(place) * 2
    folders.forEach(({ tab }, i) => { tab.style.zIndex = depth(places[i]) })
    for (const el of [...work.map(f => f.item), cv]) el.style.zIndex = 30

    // the folders are heavy and slide the farthest; the ones that end up far away leave first
    const spots = folders.map((_, i) => lying(angleOf(i, n), i % 2 ? 0.86 : 1, FOLDER.w, FOLDER.h, fits(Math.min(s, 1) * 0.92, FOLDER.w, FOLDER.h), [-15, 9, -5, 13, 16][i % 5]))
    const order = spots.map((p, i) => [Math.abs(p.x - mouth.x), i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i)
    folders.forEach(({ tab }, i) => {
      const place = order.indexOf(i), away = Math.sign(spots[i].x - mouth.x) || 1
      playing.push(land(tab, toPlace(thrown(tab), [FOLDER.w, FOLDER.h], { start: LANDS + place * 55, ...out(spots[i], FOLDER.w, FOLDER.h), spot: spots[i], home: middle(places[i], FOLDER.h), back: PULLED + 160 + i * 45, spin: away * 60, weight: 230 })))
    })
    // the papers scatter between them, then drop into their folders
    const h = Math.min(H * (wide ? 0.23 : 0.17), 200)
    work.forEach(({ item, shape, home }, k) => {
      const angle = angleOf(k + 0.5, work.length + 1), place = middle(places[home], FOLDER.h), away = way * Math.cos(angle)
      const spot = lying(angle, [0.8, 0.55, 0.92][k % 3], shape.w, shape.h, fits(Math.min(h / shape.h, h * 1.45 / shape.w), shape.w, shape.h), away * -8 + (k % 2 ? 7 : -6))
      const free = row(places[home]) ? Infinity : Math.max(40, place.y - fh / 2 - under) // the headline stays readable
      const small = Math.min(fw * 0.62 / shape.w, fh * 0.6 / shape.h, free / shape.h), high = place.y - fh / 2 - shape.h * small / 2 + 6
      const { swoop, drop } = toFolder(thrown(item), [shape.w, shape.h], { start: LANDS + 70 + k * 45, ...out(spot, shape.w, shape.h), spot, above: { x: place.x, y: high, scale: small }, into: { x: place.x, y: place.y, scale: small }, back: PULLED + 240 + k * 45, spin: away * 70 || 50, weight: 250 }, () => { item.classList.replace('thrown', 'filed'); item.style.zIndex = depth(places[home]) - 1 })
      playing.push(swoop, { finished: drop.then(a => { playing.push(a); land(item, a, swoop); return a.finished }), cancel() {} })
    })
    const sheet = [paper.w, cv.offsetHeight], cvSpot = lying(Math.PI * 0.3, 0.6, ...sheet, fits(rest.cs * (wide ? 0.6 : 0.8), ...sheet), -8)
    playing.push(land(cv, toPlace(thrown(cv), sheet, { start: LANDS + 250, ...out(cvSpot, ...sheet), spot: cvSpot, home: middle(rest.cv, sheet[1]), back: PULLED + 200, spin: way * 50, weight: 260 })))
    root.classList.replace('waiting', 'unpacking')
    // the last to arrive ends the opening; rejected only when it was stopped early
    Promise.all(playing.map(a => a.finished)).then(skip, () => {})
  }

  const TITLES = { cv: 'CV', timeline: 'Timeline' }
  function show() { // everything that depends on what is open, apart from where it sits
    const { folder, file } = now, name = t('Fahad Al-Bassam'), open = file ? t(file.title) : folder ? t(folder.name) : now.sheet ? t(TITLES[now.sheet]) : ''
    document.title = open ? `${open} | ${name}` : name
    if (file?.src) { render(about, words(file)); about.scrollTop = 0 }
    for (const { tab, data } of folders) {
      const on = data === folder
      tab.classList.toggle('on', on); tab.href = on ? '#' : '#' + data.id; tab.setAttribute('aria-expanded', on)
    }
    const trail = [[t('Fahad Al-Bassam'), '#'], ...folder ? [[t(folder.name), '#' + folder.id]] : [], ...file ? [[t(file.title), location.hash]] : [], ...now.sheet ? [[t(TITLES[now.sheet]), '#' + now.sheet]] : []]
    render(crumbs, html`<ol>${trail.map(([name, href], i) => html`<li>${i === 0 ? html`<h1><a href="${href}">${name}</a></h1>` : html`<a href="${href}">${name}</a>`}</li>`)}</ol>`)
    crumbs.querySelector('li:last-child a').setAttribute('aria-current', 'page')
    root.classList.toggle('opened', !!(folder || now.sheet))
  }
  addEventListener('hashchange', () => {
    skip()
    before = now; now = read(); show(); layout()
    const find = f => folders.flatMap(x => x.files).find(x => x.data === f)
    if (now.file) sharpen(find(now.file))
    // keyboard and screen-reader focus follows what opened, and returns to where it came from
    const page = { cv, timeline: story }[now.sheet]
    const target = page ? page.firstElementChild : now.file ? (now.file.src ? about : find(now.file).item.firstElementChild)
      : before.sheet && !now.folder ? (before.sheet === 'cv' ? cv.lastElementChild : intro.querySelector('.clock')) : before.file && now.folder === before.folder ? find(before.file).hit : before.folder && !now.folder ? folders.find(x => x.data === before.folder).tab : null
    target?.focus({ preventScroll: true })
    const closed = before.sheet ? { cv, timeline: story }[before.sheet] : before.file && find(before.file).item; if (closed && !closed.classList.contains('open')) closed.firstElementChild.scrollTop = 0
  })
  root.addEventListener('click', e => { // a small picture becomes the large one
    const picked = e.target.closest('[data-shot]'); if (!picked) return
    const body = picked.closest('.body')
    for (const b of body.querySelectorAll('[data-shot]')) b.setAttribute('aria-pressed', b === picked)
    body.querySelectorAll('.stage img').forEach((img, i) => img.classList.toggle('on', i === +picked.dataset.shot))
  })
  root.addEventListener('click', e => { // a tool shows the projects that used it
    const picked = e.target.closest('[data-used]'); if (!picked) return
    const page = picked.closest('.body')
    for (const b of page.querySelectorAll('[data-used]')) b.setAttribute('aria-pressed', b === picked)
    render(page.querySelector('.used'), html`${t('Used in:')} ${picked.dataset.used.split(' ').map(id => html`<a href="#projects/${id}">${t(PROJECT(id).title)}</a> `)}`)
  })
  const back = () => { if (now.folder || now.sheet) location.hash = parent() }
  addEventListener('keydown', e => { if (e.key === 'Escape') back() })
  const empty = e => !e.target.closest('a, .item, .about, .cap')
  let pressed = false // a press that starts on empty space and ends there; selecting text must not close anything
  root.addEventListener('pointerdown', e => { pressed = empty(e) })
  root.addEventListener('click', e => { e.target.closest('.cap')?.parentElement.querySelector('.hit').click(); if (pressed && empty(e)) back() })
  const pair = el => { const f = folders.flatMap(x => x.files).find(f => f.item === el); return f ? [el, f.cap] : [el] } // a file takes its name along
  const drag = draggable(root, {
    moved,
    picked: target => { const el = target.closest('.folder, .item'); return el && places.get(el)?.free ? el : null },
    bounds(el) { // how far it can go: all of it stays on the page
      const { x, y, w, scale = 1 } = places.get(el), wide = w * scale, tall = el.offsetHeight * scale, left = rtl() ? root.clientWidth - x - wide : x
      return [8 - left, 4 - y, Math.max(8, root.clientWidth - wide - 8) - left, Math.max(4, root.clientHeight - tall - 8) - y]
    },
    placed(el) { const [, cap] = pair(el); if (cap) moved.set(cap, moved.get(el)); for (const x of moved.keys()) draw(x) },
  })
  if (!now.folder && !now.sheet && !seen() && !matchMedia('(prefers-reduced-motion: reduce)').matches) { bag = messengerBag(open); root.classList.add('waiting'); root.inert = true }
  build(); if (now.file) sharpen(folders.flatMap(x => x.files).find(x => x.data === now.file)); onLanguage(() => { if (falling) skip(); build(); bag?.label() })
  // a new window size: everything glides to the best arrangement for it, also what was dragged away
  let first = true
  const sized = new Promise(done => new ResizeObserver(() => { if (falling) skip(); drag.drop(); moved.clear(); if (first || bag) settle(); else { measure(); layout() } first = false; done() }).observe(root))
  const lettered = document.fonts.ready.then(settle) // the words are their final size now
  if (bag) {
    const pictures = [...root.querySelectorAll('img[src]')].map(i => i.decode().catch(() => {})) // a missing picture must not hold up the page
    ready = Promise.all([bag.enough, sized, lettered, ...pictures]); ready.then(prepare, () => {})
    bag.loaded.then(() => { if (!falling) wake(root) }, () => {}) // the rest of the pictures, once nothing the opening needs is still on its way
    bag.stand().catch(skip) // a bag nobody can see must not hold up the page
    addEventListener('pointerdown', () => { if (falling) skip() }, { capture: true }) // nobody has to sit through it
    addEventListener('keydown', e => { if (e.key === 'Escape') skip() }, { capture: true })
  }
}
