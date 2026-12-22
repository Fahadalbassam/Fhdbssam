// PROTOTYPE. The portfolio: folders, files and the CV all lie in one white space.
// Opening something never leaves the page. Every object gets a new place, and CSS springs carry it there.
// What is open lives in the address (#projects/regi), so the Back button and shared links work.
import { FOLDERS } from './content.js'
import { TOOLKIT } from './toolkit.js'
import { CV } from './cv.js'
import { t, rtl, onLanguage, fileCount } from './i18n.js'
import { html, render } from './html.js'

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const [hackathons, projects, ...others] = FOLDERS
const DATA = [hackathons, projects, TOOLKIT, ...others].map(([name, , files]) => ({ name, id: slug(name), files: files.map(f => ({ ...f, id: slug(f.title), src: f.img ? `/art/files/${f.img}.jpg` : f.pic ?? f.logo })) }))
const FOLDER = { w: 200, h: 160 } // drawn at this size, then scaled into place

const outside = (label, href) => html`<a class="out" href="${href}" target="_blank" rel="noopener noreferrer">${t(label)}</a>`
const words = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p><p>${t(f.text)}</p>
  ${f.bands && html`<dl class="bands">${f.bands.map(([n, s]) => html`<div><dt>${t(n)}</dt><dd>${s.toFixed(1)}</dd></div>`)}</dl>`}
  ${f.points.length > 0 && html`<ul>${f.points.map(p => html`<li>${t(p)}</li>`)}</ul>`}${f.link && outside(...f.link)}`
const section = s => html`<section class="${s.short ? 'short' : ''}"><h3>${s.title}</h3>${s.items.map(i => html`<div class="entry">${i.title && html`<h4>${i.title}</h4>`}${i.note && html`<p class="tag">${i.note}</p>`}
  ${i.points && html`<ul>${i.points.map(p => html`<li>${p}</li>`)}</ul>`}</div>`)}</section>`
const cvPage = c => html`<header><div><h2>${c.name}</h2><p class="tag">${c.place}</p></div><p>${c.summary}</p></header>
  <div class="cols">${c.sections.map(section)}</div>`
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
  let folders, intro, sheet, cv, about, shut
  let now = read(), before = {}

  function read() {
    const [a, b] = location.hash.slice(1).split('/')
    if (a === 'cv') return { cv: true }
    const folder = DATA.find(d => d.id === a), file = folder?.files.find(f => f.id === b)
    return { folder, file }
  }
  const bar = crumbs.parentElement
  const parent = () => now.file ? '#' + now.folder.id : '#'

  function build() { // again whenever the language changes
    render(root, html`
      <section class="intro"><p>${t('I build real products with an eye for design and professionalism.')}</p>
        <div>${outside('GitHub', 'https://github.com/Fahadalbassam')}${outside('LinkedIn', 'https://www.linkedin.com/in/fahad-albassam-2a489727b/')}</div></section>
      ${DATA.map(d => html`
        <a class="folder" data-id="${d.id}"><svg viewBox="0 0 200 160" aria-hidden="true"><path d="M14 6H64C80 6 80 26 96 26H186Q200 26 200 40V146Q200 160 186 160H14Q0 160 0 146V20Q0 6 14 6Z"/></svg>
          ${d.files.slice(0, 3).map(f => html`<span class="peek" aria-hidden="true">${f.src ? html`<img src="${f.src}" alt="">` : f.tools ? f.tools.slice(0, 4).map(([, logo]) => html`<img class="mini" src="/logos/${logo}.svg" alt="">`) : t(f.title)}</span>`)}
          <span class="front"><small>${fileCount(d.files.length)}</small><b>${t(d.name)}</b></span></a>
        <ul class="files" aria-label="${t(d.name)}">${d.files.map(f => html`<li>
          <article class="item ${f.src ? 'pic' : 'page'} ${f.shots ? 'shots' : f.logo ? 'logo' : ''}" tabindex="-1" aria-label="${t(f.title)}"><div class="body" tabindex="-1">${f.shots ? shotsView(f) : f.src ? html`<img src="${f.src}" alt="">` : f.tools ? toolsPage(f) : words(f)}</div><a class="hit" href="#${d.id}/${f.id}" aria-label="${t(f.title)}, ${t(f.tag)}"></a></article>
          <p class="cap" aria-hidden="true"><b>${t(f.title)}</b><span>${t(f.tag)}</span></p></li>`)}</ul>`)}
      <article class="item page cv" tabindex="-1" aria-label="${t('CV')}"><div class="body" tabindex="-1" aria-label="${t('CV')}" role="document">${cvPage(rtl() ? CV.ar : CV.en)}</div><a class="hit" href="#cv" aria-label="${t('Open my CV')}"></a></article>
      <aside class="about" tabindex="-1"></aside>
      <a class="shut" aria-label="${t('Close')}">&times;</a>`)
    intro = root.querySelector('.intro'); cv = root.querySelector('.cv'); about = root.querySelector('.about'); shut = root.querySelector('.shut')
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
  function put(el, { x, y, w, scale = 1, turn = 0, seen = 1 }) {
    const left = rtl() ? root.clientWidth - x - w * scale : x
    el.style.transform = `translate(${left}px, ${y}px) rotate(${rtl() ? -turn : turn}deg) scale(${scale})`
    el.style.opacity = seen; el.style.setProperty('--k', scale)
  }
  const size = (el, w, h) => { el.style.width = w + 'px'; el.style.height = h + 'px' }

  function frame() { const W = root.clientWidth, H = root.clientHeight, wide = W >= 900 && H >= 420, row = !wide && W > H * 1.15; return { W, H, wide, row, edge: wide ? 48 : 20 } }
  function measure() { // the size each file is drawn at: pictures keep their shape, pages are as long as their words
    const { W, H, wide, row, edge } = frame()
    root.classList.toggle('narrow', !wide); root.classList.toggle('row', row)
    const files = folders.flatMap(f => f.files), width = f => Math.min(f.tools ? 700 : 560, W - edge * 2)
    for (const { data: f, item } of files) if (!f.src) { item.style.width = width(f) + 'px'; item.style.height = 'auto' }
    for (const x of files) x.shape = !x.data.src ? { w: width(x.data), h: Math.min(Math.max(x.item.offsetHeight + 1, width(x.data) * (x.data.tools ? 0.68 : 0.8)), H - 24) } : x.data.shots ? SHOTS : x.data.logo ? { w: 480, h: 360 } : { w: 600, h: 600 * (x.img.naturalHeight / x.img.naturalWidth || 0.7) }
    for (const { item, shape } of files) size(item, shape.w, shape.h)
    // the CV: on a computer, the page width at which all of it fits the window with the largest text. Phones read it by scrolling.
    if (!wide) sheet = { w: W - 24, h: H - 12, scale: 1 }
    else {
      const full = { w: W - 144, h: root.offsetTop + H - 32 }; sheet = null
      cv.style.height = 'auto'
      for (let w = 880; w <= 1800; w += 40) {
        cv.style.width = w + 'px'
        const h = cv.offsetHeight + 1, scale = Math.min(full.w / w, full.h / h, 1.4)
        if (!sheet || scale > sheet.scale) sheet = { w, h, scale }
      }
    }
    size(cv, sheet.w, sheet.h)
  }
  function layout() {
    const { W, H, wide, row, edge } = frame()
    const { folder, file } = now, busy = file || now.cv

    // folders: at rest, or lined up along the bottom around the open one
    const count = DATA.length, top = wide ? 0 : intro.offsetTop + intro.offsetHeight + (row ? 12 : 24), cols = row ? count + 1 : 2, lines = Math.ceil((count + 1) / cols), space = row ? 12 : 16 // on phones the CV takes the last cell
    const s = wide ? Math.min(1, (W - edge * 2 - (count - 1) * 20) / count / FOLDER.w, H * 0.3 / FOLDER.h) : Math.min(1, (W - edge * 2 - space * (cols - 1)) / cols / FOLDER.w, (H - top - space * lines) / lines / FOLDER.h)
    const fw = FOLDER.w * s, fh = FOLDER.h * s, small = s * 0.6, active = DATA.indexOf(folder), step = FOLDER.w * small + 20
    const openTop = H - fh - (wide ? 32 : 20)
    const cell = i => ({ x: edge + (i % cols) * (W - edge * 2 - fw) / (cols - 1), y: top + Math.floor(i / cols) * (fh + space) })
    root.style.setProperty('--name', Math.max(22, Math.min(30, 13.5 / s)) + 'px'); root.classList.toggle('tiny', s < 0.62) // names stay readable on small folders
    const ahead = active * step + 8, after = (count - 1 - active) * step + 8 // room the closed ones need on each side
    const middle = wide ? Math.min(Math.max((W - fw) / 2, edge + ahead), W - edge - fw - after) : (W - fw) / 2
    folders.forEach(({ tab }, i) => {
      let place
      if (!folder) place = wide ? { x: edge + i * (W - edge * 2 - fw) / (count - 1), y: H - edge - fh } : cell(i)
      else {
        const d = i - active, x = d === 0 ? middle : d > 0 ? middle + fw + 28 + (d - 1) * step : middle - 8 + d * step
        place = { x, y: openTop + (d ? fh - FOLDER.h * small : 0), scale: d ? small : s, seen: d ? (wide ? 0.62 : 0) : 1 }
      }
      if (busy) { place.y = H + 60; place.seen = 0 }
      put(tab, { w: FOLDER.w, scale: s, ...place }); tab.inert = !!busy || (!wide && !!folder && i !== active) // what cannot be seen cannot be pressed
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
    // the koi pond shares its column: under it on a computer, beside the headline on a phone. pond.js draws it at this place.
    const room = H - edge - fh, pw = wide ? Math.min(W * 0.22, room * 0.62, 380) : row ? Math.min(W * 0.22, top * 1.1, 200) : Math.min(W * 0.34, 180), ph = pw * 0.78, axis = wide ? W * 0.775 : W - edge - pw / 2
    root.pondLayout = { axis, width: pw, waterline: wide ? room - ph / 2 - 6 : row ? top / 2 : intro.offsetTop + intro.offsetHeight - ph * 0.38 }
    root.dispatchEvent(new Event('pondlayout'))
    const cs = wide ? Math.min(W * 0.31 / sheet.w, (room - ph - 40) / sheet.h) : fw / sheet.w, spot = cell(count)
    put(cv, { w: sheet.w, ...now.cv ? { x: (W - sheet.w * sheet.scale) / 2, y: wide ? (H - root.offsetTop - sheet.h * sheet.scale) / 2 : 6, scale: sheet.scale }
      : { x: wide ? axis - sheet.w * cs / 2 : spot.x, y: wide ? Math.max(8, (room - ph - sheet.h * cs) / 2 - 8) : spot.y, scale: cs, turn: wide ? 2 : 0, ...folder && (wide ? { x: W + 80, seen: 0 } : { y: H + 40, seen: 0 }) } })
    // on phones the resting CV is a card with its opening lines, never cut off by the edge of the screen
    const top_ = cv.querySelector('header'); cv.style.height = (wide || now.cv ? sheet.h : Math.min(sheet.h, fh / cs, top_.offsetTop + top_.offsetHeight + 24)) + 'px'
    cv.classList.toggle('open', !!now.cv); cv.lastElementChild.hidden = !!now.cv
    cv.inert = !!folder; cv.firstElementChild.inert = !now.cv

    const alone = wide && !!now.cv // the CV gets the whole window, so the bar steps aside too
    bar.classList.toggle('away', alone); bar.inert = alone; root.classList.toggle('alone', alone)
    const resting = !folder && !now.cv
    intro.classList.toggle('away', !resting); intro.inert = !resting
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

  function show() { // everything that depends on what is open, apart from where it sits
    const { folder, file } = now, name = t('Fahad Al-Bassam'), open = file ? t(file.title) : folder ? t(folder.name) : now.cv ? t('CV') : ''
    document.title = open ? `${open} | ${name}` : name
    if (file?.src) { render(about, words(file)); about.scrollTop = 0 }
    for (const { tab, data } of folders) {
      const on = data === folder
      tab.classList.toggle('on', on); tab.href = on ? '#' : '#' + data.id; tab.setAttribute('aria-expanded', on)
    }
    const trail = [[t('Fahad Al-Bassam'), '#'], ...folder ? [[t(folder.name), '#' + folder.id]] : [], ...file ? [[t(file.title), location.hash]] : [], ...now.cv ? [[t('CV'), '#cv']] : []]
    render(crumbs, html`<ol>${trail.map(([name, href], i) => html`<li>${i === 0 ? html`<h1><a href="${href}">${name}</a></h1>` : html`<a href="${href}">${name}</a>`}</li>`)}</ol>`)
    crumbs.querySelector('li:last-child a').setAttribute('aria-current', 'page')
    root.classList.toggle('opened', !!(folder || now.cv))
  }
  addEventListener('hashchange', () => {
    before = now; now = read(); show(); layout()
    const find = f => folders.flatMap(x => x.files).find(x => x.data === f)
    // keyboard and screen-reader focus follows what opened, and returns to where it came from
    const target = now.cv ? cv.firstElementChild : now.file ? (now.file.src ? about : find(now.file).item.firstElementChild)
      : before.cv && !now.folder ? cv.lastElementChild : before.file && now.folder === before.folder ? find(before.file).hit : before.folder && !now.folder ? folders.find(x => x.data === before.folder).tab : null
    target?.focus({ preventScroll: true })
    const closed = before.cv ? cv : before.file && find(before.file).item; if (closed && !closed.classList.contains('open')) closed.firstElementChild.scrollTop = 0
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
  const back = () => { if (now.folder || now.cv) location.hash = parent() }
  addEventListener('keydown', e => { if (e.key === 'Escape') back() })
  const empty = e => !e.target.closest('a, .item, .about, .cap')
  let pressed = false // a press that starts on empty space and ends there; selecting text must not close anything
  root.addEventListener('pointerdown', e => { pressed = empty(e) })
  root.addEventListener('click', e => { e.target.closest('.cap')?.parentElement.querySelector('.hit').click(); if (pressed && empty(e)) back() })
  build(); onLanguage(build)
  new ResizeObserver(settle).observe(root)
  document.fonts.ready.then(settle) // the words are their final size now
}
