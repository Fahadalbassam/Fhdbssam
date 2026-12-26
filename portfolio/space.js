// The portfolio: folders, files and the CV and the timeline all lie in one white space.
// Opening something never leaves the page. Every object gets a new place, and CSS springs carry it there.
// What is open lives in the address (#projects/regi), so the Back button and shared links work.
import { FOLDERS } from './content.js'
import { MORE } from './more-files.js'
import { writeUpPage, slide } from './write-up-view.js'
import { pressOffices, stopOffices } from './offices.js'
import { TOOLKIT } from './toolkit.js'
import { CV } from './cv.js'
import { cvPage, cvFile } from './cv-view.js'
import { EMAIL, PHONE } from './addresses.js'
import { TIMELINE } from './timeline.js'
import { messengerBag, LANDS, PULLED } from './bag.js'
import { toPlace, toFolder } from './spill.js'
import { draggable } from './drag.js'
import { pictureViewer } from './viewer.js'
import { copyButton, copyLink } from './share.js'
import { t, rtl, onLanguage, fileCount, inThisLanguage } from './i18n.js'
import { html, render } from './html.js'
import { small, large, logo as mark } from './picture-paths.js'
import SHAPES from './pictures.json'
import { readAddress, addressIn, parentOf } from './address.js'

const mix = (a, b, u) => a + (b - a) * u
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const [hackathons, projects, ...others] = FOLDERS
const SHOWN = 2 + 1 + others.length // the folders on the front page; the rest live in the file page only
const DATA = [hackathons, projects, TOOLKIT, ...others, ...MORE].map(([name, , files, more], i) => ({ extra: i >= SHOWN, name, id: slug(name), ...more, files: files.map(f => ({ id: slug(f.title), ...f, src: f.img ? `/art/files/${f.img}.jpg` : f.pic ?? f.logo })) }))
const FOLDER = { w: 200, h: 160 }, A4 = { w: 794, h: 1123 } // drawn at this size, then scaled into place

// Pictures wait for their turn: what the opening shows comes first and the rest after it. The small version is enough until a file is large on the screen.
const img = (src, alt = '', cls = '', big = large(src)) => html`<img class="${cls}" data-src="${small(src)}" data-large="${big}" alt="${alt}">`
// A write-up has many pictures. The first two are enough while it is closed; the rest load as the reader gets to them.
const storyPicture = () => { let n = 0; return (src, alt, moving) => n++ < 2 ? img(src, alt) : html`<img data-later="${moving ?? large(src)}" alt="${alt}">` }
const icon = name => html`<img class="mini" data-src="${mark(name)}" alt="">`
const wake = el => { for (const i of el.querySelectorAll('img[data-src]')) { i.src = i.dataset.src; i.removeAttribute('data-src') } }
const outside = (label, href) => html`<a class="out" href="${href}" target="_blank" rel="noopener noreferrer">${t(label)}</a>`
const inside = (label, href) => html`<a class="see" href="${href}">${t(label)}</a>`
const chat = (message, about) => html`<a class="see" href="https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(t(message).replace('{}', t(about)))}" target="_blank" rel="noopener">${t('Message me on WhatsApp')}</a>` // opens a chat with me, with the message written but not sent
const estimate = from => html`<a class="${from ? 'see' : 'out'}" href="${inThisLanguage('/estimate/')}${from ? '&from=' + from : ''}">${t('Get a website estimate')}</a>` // from: the sample it was opened from
const letter = (label, about) => html`<a class="see" href="mailto:${EMAIL}?subject=${encodeURIComponent(t(about))}">${t(label)}</a>`
// where to go from a file: the thing itself first, then its code, its story and what belongs with it
const first = f => html`<div class="ways">${f.demo && outside(f.demoName ?? 'Open demo', (!rtl() && f.demoEn) || f.demo)}${f.link && outside(...f.link)}${f.estimate === true && estimate()}</div>`
const ways = f => html`<div class="ways more">${f.how && inside('How I built it', '#files/how-i-built-it/' + f.how)}${(f.see ?? []).map(([label, href]) => inside(label, href))}${typeof f.estimate === 'string' && estimate(f.estimate)}${f.ask && html`<span class="ask">${t(f.ask)}</span>`}${f.mail && letter(...f.mail)}${f.chat && chat(f.chat, f.title)}${copyButton()}</div>`
const words = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p>${f.label && html`<p class="label">${t(f.label)}</p>`}<p>${t(f.text)}</p>${(f.demo || f.link || f.estimate === true) && first(f)}
  ${f.bands && html`<dl class="bands">${f.bands.map(([n, s]) => html`<div><dt>${t(n)}</dt><dd>${s.toFixed(1)}</dd></div>`)}</dl>`}
  ${(f.lists ?? []).map(([name, items]) => html`<h3>${t(name)}</h3><ul>${items.map(i => html`<li>${t(i)}</li>`)}</ul>`)}
  ${f.points.length > 0 && html`<ul>${[...f.points, f.role].filter(Boolean).map(p => html`<li>${t(p)}</li>`)}</ul>`}${ways(f)}`
const when = value => html`<time datetime="${value}">${new Intl.DateTimeFormat(rtl() ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', { timeZone: 'UTC', month: 'long' }).format(new Date(value + '-01T00:00:00Z'))}</time>`
const event = e => { const inside = html`${when(e.month)}<span><b>${t(e.title)}</b><small>${t(e.note)}</small></span>`; return html`<li>${e.href ? html`<a href="${e.href.startsWith('/') ? inThisLanguage(e.href) : e.href}">${inside}</a>` : html`<div>${inside}</div>`}</li>` }
const years = [...new Set(TIMELINE.map(e => e.month.slice(0, 4)))]
const timelinePage = () => html`<h2>${t('Timeline')}</h2>${years.map(y => html`<section><h3>${y}</h3><ol>${TIMELINE.filter(e => e.month.startsWith(y)).map(e => event(e))}</ol></section>`)}`
// several pictures: the front covers them until the file is open, then one is large and the rest are picked from below it
const SHOTS = { w: 600, h: 402 }, EDGE = 9, STRIP = 80
const ratio = src => SHAPES[src][0] / SHAPES[src][1]
const stageOf = f => Math.max(1.45, ratio(f.shots[0][0])) // the large picture has the shape of the first one, so the file can be a little taller once it is open
const openHeight = f => Math.round((SHOTS.w - EDGE * 2) / stageOf(f)) + STRIP + EDGE * 3
// A drawing that moves is a still picture until the file is open. The card is two layers, tilted by the page.
const card = (name, cls) => html`<span class="tilt ${cls}"><span><img data-large="/scenes/card-face.webp" alt=""><img data-large="/scenes/card-words.webp" alt="${name}"></span></span>`
const fits = (f, src) => Math.abs(ratio(src) / stageOf(f) - 1) > 0.2 ? 'whole' : '' // a picture of another shape is shown whole instead of cut
const shotsView = f => html`<div class="stage" style="aspect-ratio:${stageOf(f)}">${f.shots.map(([src, name, moving], i) => moving === 'card' ? card(t(name), i ? '' : 'on') : img(src, t(name), `${i ? '' : 'on'} ${fits(f, src)}`, moving))}</div>
  <div class="strip" style="--n:${Math.max(3, f.shots.length)}">${f.shots.map(([src, name], i) => html`<button data-shot="${i}" aria-pressed="${i === 0}" aria-label="${t(name)}">${img(src)}</button>`)}</div>
  <span class="cover ${f.logo ? 'mark' : ''}" style="background:${f.bg}">${img(f.src)}</span>`
const USED = id => ['projects', 'designs'].map(d => DATA.find(x => x.id === d)).flatMap(d => d.files.filter(f => f.id === id).map(f => [f.title, d.extra ? `#files/${d.id}/${id}` : `#${d.id}/${id}`]))[0] // where a tool was used
const toolsPage = f => html`<h2>${t(f.title)}</h2><p class="tag">${t(f.tag)}</p>
  <ul class="tools">${f.tools.map(([name, logo, used]) => html`<li>${used ? html`<button data-used="${used.join(' ')}" aria-pressed="false">${tool(name, logo)}</button>` : html`<div>${tool(name, logo)}</div>`}</li>`)}</ul>
  ${f.also.length > 0 && html`<p class="also">${t('Also:')} ${f.also.map(a => t(a)).join(rtl() ? '، ' : ', ')}</p>`}
  ${f.tools.some(([, , used]) => used) && html`<p class="used" aria-live="polite">${t('Pick an underlined tool to see where I used it.')}</p>`}`
const tool = (name, logo) => html`<img data-src="${mark(logo)}" alt=""><span dir="ltr">${name}</span>`

// what the file page says about each folder
const NOTES = { hackathons: 'Competitions I joined', projects: 'Work I have done', toolkit: 'What I work with', certificates: 'Courses and tests', about: 'My studies and what I am looking for', 'how-i-built-it': 'The story behind my main projects', designs: 'Websites, interfaces and interactive work', code: 'My public repos' }
const HOME = id => ['projects', 'hackathons'].flatMap(d => DATA.find(x => x.id === d).files.some(f => f.id === id) ? [`#files/${d}/${id}`] : [])[0] // the project a write-up is about
const kind = f => t(f.repo ? 'GitHub repo' : f.shots ? 'Pictures' : f.src && !f.logo ? 'Picture' : 'Page')
const line = (href, name, about, sort, size, out, id) => html`<li data-row="${id}"><a class="line" href="${href}" ${out ? BLANK : ''}><b>${name}${out && html` <i>&#8599;</i>`}</b><span>${about}</span><span>${sort}</span><span>${size}</span></a></li>`
// A folder with sections: the first ones have covers large enough to see the work, the rest are rows
const sectioned = d => d.sections.map(s => html`<li class="section" data-section="${s.id}"><h3><a href="#files/${d.id}/${s.id}">${t(s.name)}</a></h3><p>${t(s.about)}${s.also && html`<span>. ${t('Also:')} ${s.also.map((id, i) => html`${i > 0 && (rtl() ? '، ' : ', ')}<a href="#files/${d.id}/${id}">${t(d.files.find(f => f.id === id).title)}</a>`)}</span>`}</p></li>
  ${d.files.filter(f => f.section === s.id).map(f => s.covers ? html`<li data-row="${f.id}"><a class="line big" href="#files/${d.id}/${f.id}"><b>${t(f.title)}</b><span>${t(f.tag)}</span></a></li>` : line(`#files/${d.id}/${f.id}`, t(f.title), t(f.tag), '', '', false, f.id))}`)
const BEHIND = [['Looking for', '#about/looking-for'], ['Freelancing', '#about/freelancing']], PEEK = 38 // the papers behind the CV, the farthest first, and how much of each shows above the next
const BLANK = html`target="_blank" rel="noopener noreferrer"`

export function mountSpace(root, crumbs) {
  let table, front, folders, intro, paper, cv, behind, story, about, shut, save, shown
  let now = read(), before = {}, rest
  const moved = new Map() // what the visitor has dragged, and how far from its place

  function read() { return readAddress(location.hash, DATA) }
  const bar = crumbs.parentElement
  const link = (...path) => addressIn(now, ...path)

  function build() { // again whenever the language changes
    moved.clear()
    render(root, html`
      <section class="intro"><p>${t('Always learning,\nalways will be.')}</p><p class="who">${t('Computer Science student in Dammam. Looking for a Summer 2027 co-op.')}</p>
        <div><a class="narrow-only" href="#files/designs">${t('Design Work')}</a><a class="narrow-only" href="#files">${t('All files')}</a><a class="clock" href="#timeline"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>${t('Timeline')}</a>${outside('GitHub', 'https://github.com/Fahadalbassam')}${outside('LinkedIn', 'https://www.linkedin.com/in/fahad-albassam-2a489727b/')}</div></section>
      ${DATA.map(d => html`
        <a class="folder" data-id="${d.id}"><svg viewBox="0 0 200 160" aria-hidden="true"><path d="M14 6H64C80 6 80 26 96 26H186Q200 26 200 40V146Q200 160 186 160H14Q0 160 0 146V20Q0 6 14 6Z"/></svg>
          ${d.files.slice(0, 3).map(f => html`<span class="peek" aria-hidden="true">${f.src ? img(f.src) : f.tools ? f.tools.slice(0, 4).map(([, logo]) => icon(logo)) : t(f.title)}</span>`)}
          <span class="front"><small>${fileCount(d.files.length)}</small><b>${t(d.name)}</b></span></a>
        <ul class="files" aria-label="${t(d.name)}">${d.files.map(f => html`<li>
          <article class="item ${f.src ? 'pic' : 'page'} ${f.shots ? 'shots' : f.logo ? 'logo' : ''}" tabindex="-1" aria-label="${t(f.title)}"><div class="body" tabindex="-1">${f.shots ? shotsView(f) : f.src ? img(f.src) : f.tools ? toolsPage(f) : f.story ? writeUpPage(f.story, rtl() ? 'ar' : 'en', storyPicture(), html`${HOME(f.id) && inside('See the project', HOME(f.id))}${copyButton()}`) : words(f)}</div><a class="hit" href="#${d.id}/${f.id}" aria-label="${t(f.title)}, ${t(f.tag)}"></a></article>
          <p class="cap" aria-hidden="true"><b>${t(f.title)}</b><span>${t(f.tag)}</span></p></li>`)}</ul>`)}
      <section class="table"><h2 tabindex="-1"></h2><div class="cols" aria-hidden="true"><span>${t('Name')}</span><span>${t('About it')}</span><span>${t('Kind')}</span><span>${t('Size')}</span></div>
        <ul class="lines">${DATA.map(d => line('#files/' + d.id, t(d.name), t(NOTES[d.id]), t('Folder'), fileCount(d.files.length), false, d.id))}${line('#files/cv', t('CV'), t('One page'), 'PDF', '', false, 'cv')}</ul>
        ${DATA.map(d => html`<ul class="lines ${d.sections ? 'laid' : ''}">${d.sections ? sectioned(d) : d.files.map(f => line(f.repo ?? `#files/${d.id}/${f.id}`, t(f.title), t(f.tag), kind(f), '', f.repo, f.id))}</ul>`)}</section>
      ${BEHIND.map(([name, href]) => html`<a class="behind" href="${href}" draggable="false"><span>${t(name)}</span></a>`)}
      <article class="item page story" tabindex="-1" aria-label="${t('Timeline')}"><div class="body" tabindex="-1">${timelinePage()}</div></article>
      <article class="item page cv" tabindex="-1" aria-label="${t('CV')}"><div class="body" tabindex="-1" aria-label="${t('CV')}" role="document">${cvPage(rtl() ? CV.ar : CV.en)}</div><a class="hit" href="#cv" aria-label="${t('Open my CV')}"></a></article>
      <div class="save"><a download>${t('Download PDF')}</a>${copyButton()}<button class="see other" lang="${rtl() ? 'en' : 'ar'}">${rtl() ? 'English' : 'العربية'}</button></div>
      <div class="shown"><p aria-live="polite"></p><button data-enlarge>${t('View larger')}</button></div>
      <aside class="about" tabindex="-1"></aside>
      <a class="shut" aria-label="${t('Close')}">&times;</a>`)
    table = root.querySelector('.table'); intro = root.querySelector('.intro'); cv = root.querySelector('.cv'); behind = [...root.querySelectorAll('.behind')]; story = root.querySelector('.story'); about = root.querySelector('.about'); shut = root.querySelector('.shut'); save = root.querySelector('.save'); shown = root.querySelector('.shown')
    const tabs = root.querySelectorAll('.folder'), lists = root.querySelectorAll('.files')
    folders = DATA.map((data, i) => ({ data, tab: tabs[i], files: [...lists[i].children].map((li, k) => {
      return { data: data.files[k], li, item: li.querySelector('.item'), cap: li.querySelector('.cap'), hit: li.querySelector('.hit') }
    }) }))
    front = folders.filter(f => !f.data.extra)
    show()
    settle()
    if (bag) for (const el of [...front.map(f => f.tab), ...samples().map(f => f.item)]) wake(el); else wake(root)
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
    const files = folders.flatMap(f => f.files), width = f => Math.min(f.story ? 1080 : f.tools ? 700 : 560, W - edge * 2)
    for (const { data: f, item } of files) if (!f.src) { item.style.width = width(f) + 'px'; item.style.height = 'auto' }
    for (const x of files) x.shape = !x.data.src ? { w: width(x.data), h: Math.min(Math.max(x.item.offsetHeight + 1, width(x.data) * (x.data.tools ? 0.68 : 0.8)), H - 24) } : x.data.shots ? { ...SHOTS, open: openHeight(x.data) } : x.data.logo ? { w: 480, h: 360 } : { w: 600, h: 600 * SHAPES[x.data.src][1] / SHAPES[x.data.src][0] }
    for (const { item, shape } of files) size(item, shape.w, shape.h)
    // the CV: a real A4 page on a computer; on a phone its words are set to the width of the screen
    paper = wide ? A4 : { w: W - 24, h: H - 12 - SAVE }
    size(cv, paper.w, paper.h)
    const tw = Math.min(680, W - edge * 2); story.style.width = tw + 'px'; story.style.height = 'auto'; story.style.height = Math.min(story.offsetHeight + 1, H - 24) + 'px'
    intro.style.width = wide ? resting().cx - edge - 36 + 'px' : ''
  }
  // How things lie when nothing is open. The folders fill the free space as a neat block: every number of columns is tried,
  // and the one with the largest folders wins (if several can, the fullest block, then the widest). On a computer the CV stands beside the block, elsewhere it is the last cell of it.
  const SAVE = 62 // the room under the open CV for its buttons, so they never lie on its words
  function resting() {
    const { W, H, wide, row, edge } = frame(), top = intro.offsetTop + intro.offsetHeight + (wide ? 28 : row ? 12 : 24)
    const low = wide ? edge : row ? 14 : 20, gap = row ? 12 : wide ? 24 : 16
    const ch = Math.min(H - 14 - low - (wide ? PEEK * BEHIND.length : 0), W * 0.29 * A4.h / A4.w, 1000), cw = ch * A4.w / A4.h, cx = W - edge - 10 - cw
    const cells = SHOWN + (wide ? 0 : 1), room = { w: (wide ? cx - 44 : W - edge) - edge, h: H - top - low }
    let best = { s: 0 }
    for (let cols = 1; cols <= cells; cols++) {
      const lines = Math.ceil(cells / cols), s = Math.min(wide ? Math.max(1.25, W / 1150) : 1.6, (room.w - gap * (cols - 1)) / cols / FOLDER.w, (room.h - gap * (lines - 1)) / lines / FOLDER.h)
      const empty = cols * lines - cells
      if (s > best.s + 0.001 || (s > best.s - 0.001 && lines > 1 && empty <= best.empty)) best = { s, cols, lines, empty }
    }
    const { s, cols, lines } = best, fw = FOLDER.w * s, fh = FOLDER.h * s
    const gx = cols > 1 ? Math.min(gap * 1.8, (room.w - fw * cols) / (cols - 1)) : 0, gy = lines > 1 ? Math.min(gap * 1.4, (room.h - fh * lines) / (lines - 1)) : 0
    const y0 = wide ? H - low - fh * lines - gy * (lines - 1) : top // on a computer the block stands on the floor, in line with the CV
    return { s, fw, fh, cs: cw / A4.w, ch, cx, cy: H - low - ch, cell: i => ({ x: edge + (i % cols) * (fw + gx), y: y0 + Math.floor(i / cols) * (fh + gy) }) }
  }
  // The file page: the same folders, papers and CV become the small pictures at the start of each row
  function rows() {
    const { W, H, wide, row, edge } = frame(), open = DATA.indexOf(now.folder), n = open < 0 ? DATA.length + 1 : now.folder.files.length
    const tw = Math.min(1120, W - edge * 2), tx = (W - tw) / 2, head = wide ? 124 : row ? 52 : 76, cols = row ? 2 : 1, per = cols > 1 ? Math.max(Math.ceil(n / cols), 3) : n
    const high = Math.max(56, Math.min(wide ? 64 : 62, (H - head - 14) / per)), box = { w: wide ? 62 : 50, h: Math.min(high - 14, 46) }, pad = wide ? 14 : 4
    for (const [k, v] of Object.entries({ '--row': high + 'px', '--icon': box.w + pad + 14 + 'px', '--per': per, '--cols': cols })) table.style.setProperty(k, v)
    Object.assign(table.style, { left: tx + 'px', width: tw + 'px', height: head + per * high + 20 + 'px' }); // rows stay large enough to press; when they do not all fit, the page scrolls
    table.style.setProperty('--head', head + 'px')
    const laid = now.folder?.sections && lay(now.folder, { tw, wide, row, head, high, pad, box })
    table.classList.toggle('sectioned', !!laid); if (laid) table.style.height = laid.end + 20 + 'px'
    const spot = (i, w, h) => { if (laid) { const b = laid.spots[i], k = Math.min(b.w / w, b.h / h); return { x: tx + b.x + (b.w - w * k) / 2, y: b.y + (b.h - h * k) / 2, scale: k } } const k = Math.min(box.w / w, box.h / h), col = Math.floor(i / per); return { x: tx + col * tw / cols + pad + (box.w - w * k) / 2, y: head + (i % per) * high + (high - h * k) / 2, scale: k } }
    const mark = wide ? 0.42 : row ? 0.22 : 0.3 // the open folder stands beside its name
    // with a folder open, the rest slide straight out through the wall that reading starts from: left in English, right in Arabic
    const lines = cols > 1 ? Math.max(Math.ceil((DATA.length + 1) / cols), 3) : DATA.length + 1
    const gone = (i, w, scale) => ({ x: -w * scale - 24, y: Math.max(0, Math.min(H - 60, head + (i % lines) * high - (scrolled.get('files') ?? 0))), scale, turn: 0, seen: 0 })
    const place = id => { const i = now.folder.files.findIndex(f => f.id === id); return laid ? laid.spots[i].y : head + (i % per) * high }
    return { open, spot, gone, place, sections: laid?.tops, tab: i => i === open ? { x: tx, y: wide ? 12 : 4, scale: mark } : open < 0 ? spot(i, FOLDER.w, FOLDER.h) : gone(i, FOLDER.w, spot(0, FOLDER.w, FOLDER.h).scale) }
  }
  // where the sections, covers and rows of a folder go, measured from the start of its list
  function lay(d, { tw, wide, row, head, high, pad, box }) {
    const ul = table.querySelectorAll('.lines')[DATA.indexOf(d) + 1], spots = [], tops = {}, gap = wide ? 28 : 16; let y = 0
    const at = (el, x, w, h) => Object.assign(el.style, { insetInlineStart: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' })
    for (const s of d.sections) {
      const mine = d.files.flatMap((f, k) => f.section === s.id ? [k] : []), title = ul.querySelector(`[data-section="${s.id}"]`), li = k => ul.querySelector(`[data-row="${d.files[k].id}"]`)
      tops[s.id] = head + y; title.style.height = 'auto'; title.style.width = tw + 'px'; const tall = title.offsetHeight; at(title, 0, tw, tall); y += tall + 12
      if (s.covers) {
        const cols = wide || row ? 3 : 1, w = (tw - gap * (cols - 1)) / cols, h = w * SHOTS.h / SHOTS.w, under = 62
        mine.forEach((k, i) => { const x = (i % cols) * (w + gap); at(li(k), x, w, h + under); li(k).style.setProperty('--cover', h + 'px'); spots[k] = { x, y: head + y, w, h }; if (i % cols === cols - 1 || i === mine.length - 1) y += h + under + gap })
      } else for (const k of mine) { at(li(k), 0, tw, high); spots[k] = { x: pad, y: head + y + (high - box.h) / 2, w: box.w, h: box.h }; y += high }
      y += wide ? 26 : 18
    }
    return { spots, tops, end: head + y }
  }
  // Only the lists of the file page scroll, and the page itself is what scrolls, so rows and their pictures move as one.
  // Everything else is placed from the top of the window, so whatever was scrolled is handed over to the movement and nothing jumps.
  let aim = now.section // the section the address asks for, until the visitor moves on their own
  for (const e of ['wheel', 'touchmove', 'keydown', 'pointerdown']) addEventListener(e, () => { aim = null }, { passive: true, capture: true })
  const scrolled = new Map(); let showing = null // how far down each list was left, and the one on the screen
  function scrollTo(next, was, list) {
    if (showing) scrolled.set(showing, was)
    if (!now.browsing) scrolled.clear(); else if (next === 'files') for (const k of [...scrolled.keys()]) if (k !== next) scrolled.delete(k)
    showing = next; root.classList.toggle('scrolls', !!next); 
    const from = next && next !== 'files' && !scrolled.has(next) && before.file && before.folder === now.folder ? before.file.id : null // opened by a direct link, so its row may be further down
    root.scrollTop = next && aim ? list.sections[aim] - 14 : from ? list.place(from) - root.clientHeight * 0.4 : scrolled.get(next) ?? 0
    const shift = root.scrollTop - was
    if (!shift || root.classList.contains('jump') || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const easing = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim(), start = `0 ${shift}px`
    for (const el of [...folders.flatMap(f => [f.tab, ...f.files.map(x => x.item)]), cv, story, shut]) el.animate({ translate: [start, '0 0'] }, { duration: 850, delay: parseFloat(el.style.transitionDelay) || 0, easing, fill: 'backwards' })
    for (const el of next ? table.querySelectorAll('.lines:not(.on)') : [table]) el.animate({ translate: [start, start] }, 200) // what fades away does it where it was
  }
  function layout() {
    const was = root.scrollTop
    const list = now.browsing && rows(), turned = !!before.browsing !== !!now.browsing
    const { W, H, wide, row, edge } = frame()
    const { folder, file } = now, busy = file || now.sheet, reading = now.sheet === 'cv'

    // folders: at rest, or lined up along the bottom around the open one
    const count = SHOWN, home = resting(), top = wide ? 0 : intro.offsetTop + intro.offsetHeight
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
      if (list) place = busy ? { ...list.tab(i), seen: 0 } : list.tab(i)
      else if (DATA[i].extra) place = { x: edge + 150, y: -50, scale: 0.12, seen: 0 } // inside the button beside my name
      tab.style.transitionDelay = turned ? i * 24 + 'ms' : ''
      put(tab, rest.places[i] = { w: FOLDER.w, scale: s, ...place }, !folder && !busy && !list); tab.inert = !!busy || (list ? i !== active : DATA[i].extra || (!wide && !!folder && i !== active)) // what cannot be seen cannot be pressed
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
          else if (mine) place = f.src ? picturePlace({ w, h: shapes[k].open ?? shapes[k].h }, frame()) : { x: (W - w) / 2, y: (H - shapes[k].h) / 2 }
          else if (busy) place = { ...place, y: y + 24, seen: 0 }
          if (list && !mine) { const t = list.tab(i); place = on ? { ...list.spot(k, w, shapes[k].h), seen: busy ? 0 : 1 } : { x: t.x, y: t.y, scale: 0.06, seen: 0 } }
          for (const el of [item, cap]) el.style.transitionDelay = just ? `${k * 32}ms` : '0ms'
          if (shapes[k].open) item.style.height = (mine ? shapes[k].open : shapes[k].h) + 'px'
          put(item, { w, ...place }, on && !busy && !list)
          if (mine && f.src) Object.assign(shown.style, { insetInlineStart: place.x + 'px', top: place.y + (shapes[k].open ?? shapes[k].h) * place.scale + 4 + 'px', width: w * place.scale + 'px' })
          cap.style.width = (even ? column : w * scale) + 'px'
          put(cap, { x, y: y + heights[n] + 9, w: even ? column : w * scale, seen: on && !busy && !list ? 1 : 0 }, on && !busy && !list)
          item.classList.toggle('open', mine); hit.hidden = mine
          li.inert = !on || (list ? !mine : busy && !mine); item.firstElementChild.inert = !mine
          x += (even ? column : w * scale) + gap
        }
        y += heights[n] + capH + gap
      })
    })

    // the CV: a sheet of paper at rest, the same sheet at reading size when open
    const cs = wide ? home.cs : home.fw / paper.w, spot = home.cell(count); rest.cs = cs
    const full = root.offsetTop + H - 20 - SAVE // the whole height of the window
    put(cv, rest.cv = { w: paper.w, ...reading ? { x: (W - paper.w) / 2, y: wide ? 16 - root.offsetTop : 6 }
      : { x: wide ? home.cx : spot.x, y: wide ? home.cy : spot.y, scale: cs, turn: wide ? 1.5 : 0, ...(folder || now.sheet) && (wide ? { x: W + 80, seen: 0 } : { y: H + 40, seen: 0 }), ...list && !reading && (folder ? list.gone(DATA.length, paper.w, list.spot(0, paper.w, paper.h).scale) : { ...list.spot(DATA.length, paper.w, wide ? paper.h : home.fh / cs), turn: 0, seen: now.sheet ? 0 : 1 }) } }, !folder && !now.sheet && !list)
    cv.style.transitionDelay = turned ? count * 24 + 'ms' : ''
    // on phones the resting CV is a card as tall as the folders, with its opening lines
    cv.style.height = (wide ? (reading ? Math.min(paper.h, full) : paper.h) : reading ? paper.h : home.fh / cs) + 'px'
    cv.classList.toggle('open', reading); cv.lastElementChild.hidden = reading
    cv.inert = !!folder || (!!list && !reading) || now.sheet === 'timeline'; cv.firstElementChild.inert = !reading
    save.classList.toggle('on', reading); save.inert = !reading

    // more papers lie behind it on a computer, each a little higher so its name can be read
    const idle = wide && !folder && !now.sheet && !list
    behind.forEach((el, i) => {
      const up = behind.length - i, w = home.ch * A4.w / A4.h; size(el, w, home.ch)
      put(el, { w, x: idle ? home.cx - up * 5 : W + 80, y: home.cy - up * PEEK, turn: [-0.4, 0.7][i], seen: idle ? 1 : 0 }); el.inert = !idle
    })

    // the timeline grows out of the headline's column
    const told = now.sheet === 'timeline', tw = story.offsetWidth, th = story.offsetHeight
    put(story, { w: tw, ...told ? { x: (W - tw) / 2, y: Math.max(8, (H - th) / 2 - 8) } : { x: edge, y: intro.offsetTop + intro.offsetHeight * 0.4, scale: 0.3, seen: 0 } })
    story.classList.toggle('open', told); story.inert = !told

    const alone = wide && reading // the CV gets the whole window, so the bar steps aside too
    bar.classList.toggle('away', alone); bar.inert = alone; root.classList.toggle('alone', alone)
    const nothing = !folder && !now.sheet && !list, browse = !!list && !busy
    root.classList.toggle('browsing', !!list); table.classList.toggle('on', browse); table.classList.toggle('inside', !!folder); table.inert = !browse
    table.querySelectorAll('.lines').forEach((ul, i) => { const shown = i === (list ? list.open + 1 : 0); ul.classList.toggle('on', shown); ul.inert = !shown })
    intro.classList.toggle('away', !nothing); intro.inert = !nothing
    const panel = file?.src
    about.classList.toggle('on', !!panel); about.inert = !panel
    if (panel) about.style.top = wide || row ? '' : picturePlace(null, frame()).bottom - UNDER + Math.max(UNDER, tallest(file)) + 'px'
    shown.classList.toggle('on', !!panel); shown.inert = !panel
    shut.classList.toggle('on', !!(busy || list)); shut.inert = !busy && !list; shut.href = parentOf(now)
    scrollTo(browse ? folder?.id ?? 'files' : null, was, list)
  }
  const UNDER = 68 // the caption of an open picture
  function picturePlace(shape, { W, H, wide, row, edge }) { // the picture's side of the space; the words take the rest
    const box = wide ? { x: edge, y: 24, w: W * 0.58 - edge, h: H - 48 - UNDER } : row ? { x: edge, y: 8, w: W / 2 - edge, h: H - 12 - UNDER } : { x: edge, y: 8, w: W - edge * 2, h: H * 0.36 }
    if (!shape) return { bottom: box.y + box.h + UNDER + 4 }
    const scale = Math.min(box.w / shape.w, box.h / shape.h, wide ? 1.6 : 1)
    return { x: box.x + (box.w - shape.w * scale) / 2, y: box.y + (box.h - shape.h * scale) / (wide ? 2 : 1), scale }
  }
  // the large version of what is open, put in once it has stopped moving, so it is never prepared in the middle of a motion
  async function sharpen({ item }) {
    for (const i of item.querySelectorAll('img[data-later]')) { i.loading = 'lazy'; i.src = i.dataset.later; i.removeAttribute('data-later') }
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
  const samples = () => front.flatMap(f => f.files.slice(0, frame().wide && f.files.length > 3 && f.data.id !== 'toolkit' ? 2 : 1).map(file => ({ ...file, home: folders.indexOf(f) })))
  function skip() {
    if (!bag) return
    for (const a of playing) a.cancel()
    wake(root); playing = []; bag.remove(); bag = null; falling = false; root.inert = false; root.classList.remove('waiting', 'unpacking')
    for (const el of [...folders.map(f => f.tab), ...folders.flatMap(f => f.files.map(x => x.item)), cv]) { el.classList.remove('thrown', 'filed'); el.style.zIndex = '' }
  }
  let ready = null // everything the opening shows has loaded
  // everything that will fly is drawn while the bag still stands, so the push itself has nothing left to prepare
  const prepare = () => { if (bag && !falling) for (const el of [...front.map(f => f.tab), ...samples().map(f => f.item), cv]) el.classList.add('thrown') }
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
    const thrown = el => { el.classList.add('thrown'); return el }, n = front.length, work = samples()
    // nothing in the bag is larger than what fits through its opening and behind its front
    const fits = (scale, w, h) => Math.min(scale, mouth.wide * 0.74 / w, (lies.bottom - mouth.y) * 0.92 / h)
    // where things come to lie: on the ground around the opening like a fan, never on the bag and never on top of the headline
    const title = intro.firstElementChild, under = intro.offsetTop + title.offsetHeight + title.nextElementSibling.offsetHeight + 12, titleEnd = edge + title.offsetWidth * (wide ? 0.62 : 1)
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
    front.forEach(({ tab }, i) => { tab.style.zIndex = depth(places[i]) })
    for (const el of [...work.map(f => f.item), cv]) el.style.zIndex = 30

    // the folders are heavy and slide the farthest; the ones that end up far away leave first
    const spots = front.map((_, i) => lying(angleOf(i, n), i % 2 ? 0.86 : 1, FOLDER.w, FOLDER.h, fits(Math.min(s, 1) * 0.92, FOLDER.w, FOLDER.h), [-15, 9, -5, 13, 16][i % 5]))
    const order = spots.map((p, i) => [Math.abs(p.x - mouth.x), i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i)
    front.forEach(({ tab }, i) => {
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

  const slides = f => f.shots ? f.shots.map(([src, name]) => [src, t(name)]) : [[f.src, t(f.title)]]
  function caption(f, i) { const all = slides(f); render(shown.firstElementChild, html`${f.shots && all[i][1]}${all.length > 1 && html` <small dir="ltr">${i + 1} / ${all.length}</small>`}`) }
  function tallest(f) { // room for the longest caption, so changing the picture never moves the words below it
    const p = shown.firstElementChild, now = [...p.childNodes], all = slides(f).map((_, i) => { caption(f, i); return shown.offsetHeight })
    p.replaceChildren(...now); return Math.max(...all) + 10
  }
  const viewer = pictureViewer()
  const TITLES = { cv: 'CV', timeline: 'Timeline' }
  function show() { // everything that depends on what is open, apart from where it sits
    const { folder, file } = now, name = t('Fahad Al-Bassam'), open = file ? t(file.title) : now.section ? t(folder.sections.find(s => s.id === now.section).name) : folder ? t(folder.name) : now.sheet ? t(TITLES[now.sheet]) : now.browsing ? t('Files') : ''
    document.title = open ? `${open} | ${name}` : name
    save.firstElementChild.href = cvFile(rtl() ? 'ar' : 'en')
    if (file?.src) { render(about, words(file)); about.scrollTop = 0; caption(file, 0) }
    table.querySelector('h2').textContent = t(folder ? folder.name : 'Files')
    cv.lastElementChild.href = link('cv')
    for (const { tab, data, files } of folders) {
      for (const f of files) f.hit.href = link(data.id, f.data.id)
      const on = data === folder
      tab.classList.toggle('on', on); tab.href = on ? addressIn(now) : '#' + data.id; tab.setAttribute('aria-expanded', on)
    }
    const trail = [[t('Fahad Al-Bassam'), '#'], ...now.browsing ? [[t('Files'), '#files']] : [], ...folder ? [[t(folder.name), link(folder.id)]] : [], ...file ? [[t(file.title), location.hash]] : [], ...now.sheet ? [[t(TITLES[now.sheet]), '#' + now.sheet]] : []]
    render(crumbs, html`<ol>${trail.map(([name, href], i) => html`<li>${i === 0 ? html`<h1><a href="${href}">${name}</a></h1><a id="drawer" href="${now.browsing ? '#' : '#files'}" aria-label="${t('All files')}" title="${t('All files')}" class="${now.browsing ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6l2.2 2.5h7.2A2.5 2.5 0 0 1 21 10v6.5A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5Z"/></svg><span>${t('All files')}</span></a>` : html`<a href="${href}">${name}</a>`}</li>`)}</ol>`)
    crumbs.querySelector('li:last-child a').setAttribute('aria-current', 'page')
    root.classList.toggle('opened', !!(folder || now.sheet || now.browsing))
  }
  addEventListener('hashchange', () => {
    skip(); viewer.close()
    before = now; now = read(); aim = now.section
    show(); layout()
    const find = f => folders.flatMap(x => x.files).find(x => x.data === f)
    if (now.file) sharpen(find(now.file))
    // keyboard and screen-reader focus follows what opened, and returns to where it came from
    const page = { cv, timeline: story }[now.sheet]
    const entry = (list, id) => id && table.querySelectorAll('.lines')[list].querySelector(`[data-row="${id}"] a`)
    const row = now.browsing && !now.file && !now.sheet && ((now.section ? table.querySelector(`[data-section="${now.section}"] a`) : before.browsing && (before.file && now.folder ? entry(DATA.indexOf(now.folder) + 1, before.folder === now.folder && before.file.id) : !now.folder && entry(0, before.sheet ?? before.folder?.id))) || table.querySelector('h2'))
    const target = row ? row : before.browsing && !now.browsing ? crumbs.querySelector('#drawer') : page ? page.firstElementChild : now.file ? (now.file.src ? about : find(now.file).item.firstElementChild)
      : before.sheet && !now.folder ? (before.sheet === 'cv' ? cv.lastElementChild : intro.querySelector('.clock')) : before.file && now.folder === before.folder ? find(before.file).hit : before.folder && !now.folder ? folders.find(x => x.data === before.folder).tab : null
    target?.focus({ preventScroll: true })
    const closed = before.sheet ? { cv, timeline: story }[before.sheet] : before.file && find(before.file).item; if (closed && !closed.classList.contains('open')) { closed.firstElementChild.scrollTop = 0; stopOffices(closed) }
  })
  root.addEventListener('click', e => { // a small picture becomes the large one
    const picked = e.target.closest('[data-shot]'); if (!picked) return
    const body = picked.closest('.body')
    for (const b of body.querySelectorAll('[data-shot]')) b.setAttribute('aria-pressed', b === picked)
    body.querySelectorAll('.stage > *').forEach((one, i) => one.classList.toggle('on', i === +picked.dataset.shot))
    caption(now.file, +picked.dataset.shot)
  })
  root.addEventListener('click', e => { // look closer: the button under a picture, the picture itself, or one in a write-up
    if (e.target.closest('.save .other')) return document.getElementById('lang').click() // the bar is away while the CV is open on a large screen
    if (e.target.closest('[data-copy]')) return copyLink(e.target.closest('[data-copy]'))
    const zoom = e.target.closest('[data-zoom]'); if (zoom) { const all = [...zoom.closest('.body').querySelectorAll('[data-zoom]')]; return viewer.open(all.map(z => [z.dataset.zoom, z.firstElementChild.alt]), all.indexOf(zoom), zoom) }
    const button = e.target.closest('[data-enlarge]'), stage = now.file?.src && e.target.closest('.item.open .stage, .item.open .body > img')
    if (button || stage) viewer.open(slides(now.file), Math.max(0, [...root.querySelectorAll('.item.open .stage > *')].findIndex(x => x.classList.contains('on'))), shown.lastElementChild)
  })
  root.addEventListener('pointermove', e => { // the card leans towards the mouse
    const on = e.pointerType === 'mouse' && e.target.closest('.tilt'); if (!on) return
    const r = on.getBoundingClientRect()
    on.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 26 + 'deg'); on.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 20 + 'deg')
  }, { passive: true })
  root.addEventListener('click', e => { // a tool shows the projects that used it
    const picked = e.target.closest('[data-used]'); if (!picked) return
    const page = picked.closest('.body')
    for (const b of page.querySelectorAll('[data-used]')) b.setAttribute('aria-pressed', b === picked)
    render(page.querySelector('.used'), html`${t('Used in:')} ${picked.dataset.used.split(' ').map(id => { const [title, href] = USED(id); return html`<a href="${href}">${t(title)}</a> ` })}`)
  })
  root.addEventListener('click', e => pressOffices(e.target))
  root.addEventListener('input', e => { if (e.target.closest('.compare')) slide(e.target) })
  const back = () => { const at = read(); if (at.folder || at.sheet || at.browsing) location.hash = parentOf(at) } // read again: a second press can come before the first has been drawn
  addEventListener('keydown', e => { if (e.key === 'Escape' && !viewer.isOpen()) back() })
  const empty = e => !(now.browsing && !now.file && !now.sheet) && !e.target.closest('a, button, .item, .about, .cap, .shown, .save')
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
  if (!now.folder && !now.sheet && !now.browsing && !seen() && !matchMedia('(prefers-reduced-motion: reduce)').matches) { bag = messengerBag(open); root.classList.add('waiting'); root.inert = true }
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
