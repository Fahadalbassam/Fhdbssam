// The portfolio: folders, files and the CV and the timeline all lie in one white space.
// Opening something never leaves the page. Every object gets a new place, and CSS springs carry it there.
// What is open lives in the address (#projects/regi), so the Back button and shared links work.
import { FOLDERS } from './content.js'
import { TOOLKIT } from './toolkit.js'
import { CV } from './cv.js'
import { cvPage, cvFile } from './cv-view.js'
import { TIMELINE } from './timeline.js'
import { sideBag, LANDS } from './bag.js'
import { t, rtl, onLanguage, fileCount } from './i18n.js'
import { html, render } from './html.js'

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const [hackathons, projects, ...others] = FOLDERS
const DATA = [hackathons, projects, TOOLKIT, ...others].map(([name, , files]) => ({ name, id: slug(name), files: files.map(f => ({ ...f, id: slug(f.title), src: f.img ? `/art/files/${f.img}.jpg` : f.pic ?? f.logo })) }))
const FOLDER = { w: 200, h: 160 }, A4 = { w: 794, h: 1123 } // drawn at this size, then scaled into place

const outside = (label, href) => html`<a class="out" href="${href}" target="_blank" rel="noopener noreferrer">${t(label)}</a>`
const words = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p><p>${t(f.text)}</p>
  ${f.bands && html`<dl class="bands">${f.bands.map(([n, s]) => html`<div><dt>${t(n)}</dt><dd>${s.toFixed(1)}</dd></div>`)}</dl>`}
  ${f.points.length > 0 && html`<ul>${f.points.map(p => html`<li>${t(p)}</li>`)}</ul>`}${f.link && outside(...f.link)}`
const when = value => html`<time datetime="${value}">${new Intl.DateTimeFormat(rtl() ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'UTC', month: 'long' }).format(new Date(value + '-01T00:00:00Z'))}</time>`
const event = e => { const inside = html`${when(e.month)}<span><b>${t(e.title)}</b><small>${t(e.note)}</small></span>`; return html`<li>${e.href ? html`<a href="${e.href}">${inside}</a>` : html`<div>${inside}</div>`}</li>` }
const years = [...new Set(TIMELINE.map(e => e.month.slice(0, 4)))]
const timelinePage = () => html`<h2>${t('Timeline')}</h2>${years.map(y => html`<section><h3>${y}</h3><ol>${TIMELINE.filter(e => e.month.startsWith(y)).map(e => event(e))}</ol></section>`)}`
// several pictures: the logo covers them until the file is open, then one is large and the rest are picked from below it
const SHOTS = { w: 600, h: 402 }
const shotsView = f => html`<div class="stage">${f.shots.map(([src, name], i) => html`<img class="${i ? '' : 'on'}" src="${src}" alt="${t(name)}">`)}</div>
  <div class="strip">${f.shots.map(([src, name], i) => html`<button data-shot="${i}" aria-pressed="${i === 0}" aria-label="${t(name)}"><img src="${src}" alt=""></button>`)}</div>
  <span class="cover" style="background:${f.bg}"><img src="${f.logo}" alt=""></span>`
const PROJECT = id => DATA.find(d => d.id === 'projects').files.find(f => f.id === id)
const toolsPage = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p>
  <ul class="tools">${f.tools.map(([name, logo, used]) => html`<li>${used ? html`<button data-used="${used.join(' ')}" aria-pressed="false">${tool(name, logo)}</button>` : html`<div>${tool(name, logo)}</div>`}</li>`)}</ul>
  ${f.also.length > 0 && html`<p class="also">${t('Also:')} ${f.also.map(a => t(a)).join(rtl() ? '، ' : ', ')}</p>`}
  ${f.tools.some(([, , used]) => used) && html`<p class="used" aria-live="polite">${t('Pick an underlined tool to see where I used it.')}</p>`}`
const tool = (name, logo) => html`<img src="/logos/${logo}.svg" alt=""><span dir="ltr">${name}</span>`

export function mountSpace(root, crumbs) {
  let folders, intro, paper, cv, story, about, shut, save
  let now = read(), before = {}, rest

  function read() {
    const [a, b] = location.hash.slice(1).split('/')
    if (a === 'cv' || a === 'timeline') return { sheet: a }
    const folder = DATA.find(d => d.id === a), file = folder?.files.find(f => f.id === b)
    return { folder, file }
  }
  const bar = crumbs.parentElement
  const parent = () => now.file ? '#' + now.folder.id : '#'

  function build() { // again whenever the language changes
    render(root, html`
      <section class="intro"><p>${t('Always learning,\nalways will be.')}</p>
        <div>${outside('GitHub', 'https://github.com/Fahadalbassam')}${outside('LinkedIn', 'https://www.linkedin.com/in/fahad-albassam-2a489727b/')}<a class="clock" href="#timeline" aria-label="${t('Timeline')}" title="${t('Timeline')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg></a></div></section>
      ${DATA.map(d => html`
        <a class="folder" data-id="${d.id}"><svg viewBox="0 0 200 160" aria-hidden="true"><path d="M14 6H64C80 6 80 26 96 26H186Q200 26 200 40V146Q200 160 186 160H14Q0 160 0 146V20Q0 6 14 6Z"/></svg>
          ${d.files.slice(0, 3).map(f => html`<span class="peek" aria-hidden="true">${f.src ? html`<img src="${f.src}" alt="">` : f.tools ? f.tools.slice(0, 4).map(([, logo]) => html`<img class="mini" src="/logos/${logo}.svg" alt="">`) : t(f.title)}</span>`)}
          <span class="front"><small>${fileCount(d.files.length)}</small><b>${t(d.name)}</b></span></a>
        <ul class="files" aria-label="${t(d.name)}">${d.files.map(f => html`<li>
          <article class="item ${f.src ? 'pic' : 'page'} ${f.shots ? 'shots' : f.logo ? 'logo' : ''}" tabindex="-1" aria-label="${t(f.title)}"><div class="body" tabindex="-1">${f.shots ? shotsView(f) : f.src ? html`<img src="${f.src}" alt="">` : f.tools ? toolsPage(f) : words(f)}</div><a class="hit" href="#${d.id}/${f.id}" aria-label="${t(f.title)}, ${t(f.tag)}"></a></article>
          <p class="cap" aria-hidden="true"><b>${t(f.title)}</b><span>${t(f.tag)}</span></p></li>`)}</ul>`)}
      <article class="item page story" tabindex="-1" aria-label="${t('Timeline')}"><div class="body" tabindex="-1">${timelinePage()}</div></article>
      <article class="item page cv" tabindex="-1" aria-label="${t('CV')}"><div class="body" tabindex="-1" aria-label="${t('CV')}" role="document">${cvPage(rtl() ? CV.ar : CV.en)}</div><a class="hit" href="#cv" aria-label="${t('Open my CV')}"></a></article>
      <a class="save" href="${cvFile(rtl() ? 'ar' : 'en')}" download>${t('Download PDF')}</a>
      <aside class="about" tabindex="-1"></aside>
      <a class="shut" aria-label="${t('Close')}">&times;</a>`)
    intro = root.querySelector('.intro'); cv = root.querySelector('.cv'); story = root.querySelector('.story'); about = root.querySelector('.about'); shut = root.querySelector('.shut'); save = root.querySelector('.save')
    const tabs = root.querySelectorAll('.folder'), lists = root.querySelectorAll('.files')
    folders = DATA.map((data, i) => ({ data, tab: tabs[i], files: [...lists[i].children].map((li, k) => {
      const file = { data: data.files[k], li, item: li.querySelector('.item'), cap: li.querySelector('.cap'), img: li.querySelector('.pic img'), hit: li.querySelector('.hit') }
      if (file.img && !file.img.complete) file.img.addEventListener('load', settle, { once: true }) // its real shape is known now
      return file
    }) }))
    show()
    settle()
  }

  // x is measured from the side reading starts on, so Arabic mirrors by itself
  function pose({ x, y, w, scale = 1, turn = 0, seen = 1 }) {
    const left = rtl() ? root.clientWidth - x - w * scale : x
    return { transform: `translate(${left}px, ${y}px) rotate(${rtl() ? -turn : turn}deg) scale(${scale})`, opacity: seen }
  }
  function put(el, place) { Object.assign(el.style, pose(place)); el.style.setProperty('--k', place.scale ?? 1) }
  const size = (el, w, h) => { el.style.width = w + 'px'; el.style.height = h + 'px' }

  function frame() { const W = root.clientWidth, H = root.clientHeight, wide = W >= 900 && H >= 420, row = !wide && W > H * 1.15; return { W, H, wide, row, edge: wide ? 48 : 20 } }
  function measure() { // the size each file is drawn at: pictures keep their shape, pages are as long as their words
    const { W, H, wide, row, edge } = frame()
    root.classList.toggle('narrow', !wide); root.classList.toggle('row', row)
    const files = folders.flatMap(f => f.files), width = f => Math.min(f.tools ? 700 : 560, W - edge * 2)
    for (const { data: f, item } of files) if (!f.src) { item.style.width = width(f) + 'px'; item.style.height = 'auto' }
    for (const x of files) x.shape = !x.data.src ? { w: width(x.data), h: Math.min(Math.max(x.item.offsetHeight + 1, width(x.data) * (x.data.tools ? 0.68 : 0.8)), H - 24) } : x.data.shots ? SHOTS : x.data.logo ? { w: 480, h: 360 } : { w: 600, h: 600 * (x.img.naturalHeight / x.img.naturalWidth || 0.7) }
    for (const { item, shape } of files) size(item, shape.w, shape.h)
    // the CV: a real A4 page on a computer; on a phone its words are set to the width of the screen
    paper = wide ? A4 : { w: W - 24, h: H - 12 }
    size(cv, paper.w, paper.h)
    const tw = Math.min(680, W - edge * 2); story.style.width = tw + 'px'; story.style.height = 'auto'; story.style.height = Math.min(story.offsetHeight + 1, H - 24) + 'px'
    const side = resting(); intro.style.width = wide ? side.axis - side.pw / 2 - edge - 12 + 'px' : ''
  }
  function resting() { // on a computer the CV stands on the far side with the koi pond beside it, both above the folders
    const { W, H, edge } = frame(), s = Math.min(1, (W - edge * 2 - (DATA.length - 1) * 20) / DATA.length / FOLDER.w, H * 0.3 / FOLDER.h), room = H - edge - FOLDER.h * s
    const ch = Math.min(room - 34, W * 0.24 * A4.h / A4.w, 520), cw = ch * A4.w / A4.h, pw = Math.min(W * 0.21, room * 0.62, 340)
    return { room, cs: cw / A4.w, ch, cx: W - edge - 12 - cw, pw, axis: W - edge - 12 - cw - 34 - pw / 2 }
  }
  function layout() {
    const { W, H, wide, row, edge } = frame()
    const { folder, file } = now, busy = file || now.sheet, reading = now.sheet === 'cv'

    // folders: at rest, or lined up along the bottom around the open one
    const count = DATA.length, top = wide ? 0 : intro.offsetTop + intro.offsetHeight + (row ? 12 : 24), cols = row ? count + 1 : 2, lines = Math.ceil((count + 1) / cols), space = row ? 12 : 16 // on phones the CV takes the last cell
    const s = wide ? Math.min(1, (W - edge * 2 - (count - 1) * 20) / count / FOLDER.w, H * 0.3 / FOLDER.h) : Math.min(1, (W - edge * 2 - space * (cols - 1)) / cols / FOLDER.w, (H - top - space * lines) / lines / FOLDER.h)
    const fw = FOLDER.w * s, fh = FOLDER.h * s, small = s * 0.6, active = DATA.indexOf(folder), step = FOLDER.w * small + 20
    const openTop = H - fh - (wide ? 32 : 20)
    const cell = i => ({ x: edge + (i % cols) * (W - edge * 2 - fw) / (cols - 1), y: top + Math.floor(i / cols) * (fh + space) })
    root.style.setProperty('--name', Math.max(22, Math.min(30, 13.5 / s)) + 'px'); root.classList.toggle('tiny', s < 0.62) // names stay readable on small folders
    const ahead = active * step + 8, after = (count - 1 - active) * step + 8 // room the closed ones need on each side
    const middle = wide ? Math.min(Math.max((W - fw) / 2, edge + ahead), W - edge - fw - after) : (W - fw) / 2
    rest = { s, fw, fh, places: [] }
    folders.forEach(({ tab }, i) => {
      let place
      if (!folder) place = wide ? { x: edge + i * (W - edge * 2 - fw) / (count - 1), y: H - edge - fh } : cell(i)
      else {
        const d = i - active, x = d === 0 ? middle : d > 0 ? middle + fw + 28 + (d - 1) * step : middle - 8 + d * step
        place = { x, y: openTop + (d ? fh - FOLDER.h * small : 0), scale: d ? small : s, seen: d ? (wide ? 0.62 : 0) : 1 }
      }
      if (busy) { place.y = H + 60; place.seen = 0 }
      put(tab, rest.places[i] = { w: FOLDER.w, scale: s, ...place }); tab.inert = !!busy || (!wide && !!folder && i !== active) // what cannot be seen cannot be pressed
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
          put(item, { w, ...place })
          cap.style.width = (even ? column : w * scale) + 'px'
          put(cap, { x, y: y + heights[n] + 9, w: even ? column : w * scale, seen: on && !busy ? 1 : 0 })
          item.classList.toggle('open', mine); hit.hidden = mine
          li.inert = !on || (busy && !mine); item.firstElementChild.inert = !mine
          x += (even ? column : w * scale) + gap
        }
        y += heights[n] + capH + gap
      })
    })

    // the CV: a sheet of paper at rest, the same sheet at reading size when open
    // the koi pond is beside it on a computer, and beside the headline on a phone. pond.js draws it at this place.
    const side = resting(), { room } = side, pw = wide ? side.pw : row ? Math.min(W * 0.22, top * 1.1, 200) : Math.min(W * 0.34, 180), ph = pw * 0.78, axis = wide ? side.axis : W - edge - pw / 2
    root.pondLayout = { axis, width: pw, waterline: wide ? room - ph / 2 - 22 : row ? top / 2 : intro.offsetTop + intro.offsetHeight - ph * 0.38 }
    root.dispatchEvent(new Event('pondlayout'))
    const cs = wide ? side.cs : fw / paper.w, spot = cell(count); rest.cs = cs
    const full = root.offsetTop + H - 32 // the whole height of the window
    put(cv, { w: paper.w, ...reading ? { x: (W - paper.w) / 2, y: wide ? 16 - root.offsetTop : 6 }
      : { x: wide ? side.cx : spot.x, y: wide ? (room - 26 - side.ch) / 2 : spot.y, scale: cs, turn: wide ? 2 : 0, ...(folder || now.sheet) && (wide ? { x: W + 80, seen: 0 } : { y: H + 40, seen: 0 }) } })
    // on phones the resting CV is a card with its opening lines, never cut off by the edge of the screen
    const words_ = cv.querySelector('.summary'); cv.style.height = (wide ? (reading ? Math.min(paper.h, full) : paper.h) : reading ? paper.h : row ? fh / cs : Math.min(paper.h, fh / cs, words_.offsetTop + words_.offsetHeight + 24)) + 'px'
    cv.classList.toggle('open', reading); cv.lastElementChild.hidden = reading
    cv.inert = !!folder || now.sheet === 'timeline'; cv.firstElementChild.inert = !reading
    save.classList.toggle('on', reading); save.inert = !reading

    // the timeline grows out of the headline's column
    const told = now.sheet === 'timeline', tw = story.offsetWidth, th = story.offsetHeight
    put(story, { w: tw, ...told ? { x: (W - tw) / 2, y: Math.max(8, (H - th) / 2 - 8) } : { x: edge, y: intro.offsetTop + intro.offsetHeight * 0.4, scale: 0.3, seen: 0 } })
    story.classList.toggle('open', told); story.inert = !told

    const alone = wide && reading // the CV gets the whole window, so the bar steps aside too
    bar.classList.toggle('away', alone); bar.inert = alone; root.classList.toggle('alone', alone)
    const home = !folder && !now.sheet
    intro.classList.toggle('away', !home); intro.inert = !home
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
  function settle() { root.classList.add('jump'); measure(); layout(); void root.offsetWidth; root.classList.remove('jump') } // place everything without animating

  // The opening: a bag stands on the empty page, tips over, and everything in it spills out and slides to its place.
  // It plays over the finished layout, so stopping it at any moment leaves the page exactly as it should be.
  const SEEN = 'bag-seen'
  const seen = () => { try { return sessionStorage.getItem(SEEN) } catch { return false } } // storage can be blocked
  let bag = null, falling = false, playing = []
  const samples = () => folders.flatMap(f => f.files.slice(0, frame().wide && f.files.length > 3 && f.data.id !== 'toolkit' ? 2 : 1).map(file => ({ ...file, home: folders.indexOf(f) })))
  function skip() {
    if (!bag) return
    for (const a of playing) a.cancel()
    playing = []; bag.remove(); bag = null; falling = false; root.inert = false; root.classList.remove('waiting', 'unpacking')
  }
  function spill() {
    if (!bag || falling) return
    falling = true
    try { sessionStorage.setItem(SEEN, '1') } catch { /* it will play again next time, nothing else depends on it */ }
    const { W, H, wide, edge } = frame(), { s, fw, fh, places } = rest
    const own = getComputedStyle(root).getPropertyValue('--spring').trim(), spring = CSS.supports('transition-timing-function', own) ? own : 'ease-out'
    const glide = 'cubic-bezier(.5, 0, .2, 1)', toss = 'cubic-bezier(.15, .8, .3, 1)'
    // steps are [time in ms, look, easing towards the next step]
    const run = (el, steps) => {
      const start = steps[0][0], duration = steps.at(-1)[0] - start
      playing.push(el.animate(steps.map(([time, look, easing = 'linear']) => ({ ...look, easing, offset: (time - start) / duration })), { delay: start, duration, fill: 'backwards' }))
    }
    bag.fall()
    const hole = bag.mouth(), from = { x: rtl() ? W - hole.x : hole.x, y: hole.y - root.offsetTop } // measured from the side reading starts on, like every place
    const mouth = (w, h, seen = 0) => ({ x: from.x - w * 0.05, y: from.y - h * 0.05, w, scale: 0.1, seen, turn: 70 })
    const centred = (x, y, w, h, scale, turn) => ({ x: x - w * scale / 2, y: y - h * scale / 2, w, scale, turn })
    const throwOut = (el, out, [w, h], spot, back, end, ease = spring) => run(el, [
      [out, { ...pose(mouth(w, h)), zIndex: 4 }, toss], [out + 60, { ...pose(mouth(w, h, 1)), zIndex: 4 }, toss], [out + 620, { ...pose(spot), zIndex: 4 }], [back, { ...pose(spot), zIndex: 4 }, ease], ...end])

    // the folders tumble along the floor, then line up
    const n = folders.length
    folders.forEach(({ tab }, i) => {
      const u = (i + 0.5) / n, spot = centred(edge + u * (W - edge * 2), H - edge - fh * (wide ? 0.62 : 0.8) - (i % 2) * fh * 0.45, FOLDER.w, FOLDER.h, s * 0.86, [-16, 11, -7, 15, -12][i % 5])
      const back = 1560 + i * 45
      throwOut(tab, LANDS + (n - 1 - i) * 45, [FOLDER.w, FOLDER.h], spot, back, [[back + 850, { ...pose(places[i]), zIndex: 4 }]])
    })
    // the work flies up in an arch and drops into its folders
    const work = samples(), h = Math.min(H * (wide ? 0.23 : 0.17), 200), high = intro.offsetTop + intro.firstElementChild.offsetHeight + 24 + h / 2, low = H - edge - fh * 1.3, reach = W / 2 - edge - h * (wide ? 0.7 : 0.45)
    work.forEach(({ item, shape, home }, k) => {
      const angle = Math.PI * (0.94 - 0.88 * k / (work.length - 1)), scale = Math.min(h / shape.h, h * 1.45 / shape.w), place = places[home]
      const spot = centred(W / 2 + reach * Math.cos(angle), low - (low - high) * Math.sin(angle), shape.w, shape.h, scale, Math.cos(angle) * 9)
      const end = { w: shape.w, scale: 0.12, x: place.x + fw / 2 - shape.w * 0.06, y: place.y + fh * 0.1 }, back = 1700 + k * 35
      throwOut(item, LANDS + 80 + k * 45, [shape.w, shape.h], spot, back, [[back + 480, { ...pose(end), zIndex: 1 }], [back + 580, { ...pose({ ...end, seen: 0 }), zIndex: 1 }]], glide)
    })
    const cvSpot = centred(W * 0.5, H * 0.5, paper.w, cv.offsetHeight, rest.cs * 0.9, -14)
    throwOut(cv, LANDS + 180, [paper.w, cv.offsetHeight], cvSpot, 1620, [[2500, { transform: cv.style.transform, opacity: 1, zIndex: 4 }]])
    root.classList.replace('waiting', 'unpacking')
    Promise.all(playing.map(a => a.finished)).then(skip, () => {}) // rejected only when it was stopped early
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
  if (!now.folder && !now.sheet && !seen() && !matchMedia('(prefers-reduced-motion: reduce)').matches) { bag = sideBag(spill); root.classList.add('waiting'); root.inert = true }
  build(); onLanguage(() => { if (falling) skip(); build(); bag?.label() })
  const sized = new Promise(done => new ResizeObserver(() => { if (falling) skip(); settle(); done() }).observe(root))
  const lettered = document.fonts.ready.then(settle) // the words are their final size now
  if (bag) {
    const pictures = samples().filter(f => f.img).map(f => f.img.decode().catch(() => {})) // a missing picture must not hold up the page
    const ready = Promise.all([sized, lettered, ...pictures])
    bag.stand().then(() => ready).then(spill, () => {}) // rejected only when it was pushed or skipped first
    addEventListener('pointerdown', () => { if (falling) skip() }, { capture: true }) // nobody has to sit through it
    addEventListener('keydown', e => { if (e.key === 'Escape') skip() }, { capture: true })
  }
}
