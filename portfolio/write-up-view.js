// Lays a write-up out as an article.
import './write-up.css'
import { html } from './html.js'
import { offices } from './offices.js'
import SHAPES from './pictures.json'

const link = ([name, href]) => html`<a href="${href}" target="_blank" rel="noopener noreferrer"><bdi>${name}</bdi></a>`
const list = points => html`<ul>${points.map(p => html`<li>${p}</li>`)}</ul>`
const pairs = (cls, items) => html`<dl class="${cls}">${items.map(([name, text]) => html`<div><dt>${name}</dt><dd>${text}</dd></div>`)}</dl>`
const table = ({ head, rows }) => html`<div class="rows" role="table"><div role="row">${head.map(h => html`<span role="columnheader">${h}</span>`)}</div>${rows.map(([name, ...cells]) => html`<div role="row"><b role="rowheader">${name}</b>${cells.map((c, i) => html`<p role="cell">${cells.length > 1 && html`<small aria-hidden="true">${head[i + 1]}</small>`}${c}</p>`)}</div>`)}</div>`

// image(src, alt, moving) makes the image, moving is a drawing that replaces it once it loads; more is what comes after the links of the header
export function writeUpPage(w, lang, image, more) {
  const { title, lead, facts, picture, sections } = w[lang]
  const shot = ([src, caption, moving]) => html`<figure><button data-zoom="${src}" style="aspect-ratio:${SHAPES[src].join('/')}">${image(src, caption, moving)}</button><figcaption>${caption}</figcaption></figure>`
  const compare = c => html`<div class="compare" dir="ltr" style="aspect-ratio:${SHAPES[c.before].join('/')}">${image(c.before, c.alts[0])}<div class="over">${image(c.after, c.alts[1])}</div><i></i><input type="range" min="0" max="100" value="50" aria-label="${c.ask}"></div><p class="ends" dir="ltr" aria-hidden="true">${c.labels.map(l => html`<span>${l}</span>`)}</p>`
  const section = s => html`<section>${s.title && html`<h3>${s.title}</h3>`}${s.text && html`<p>${s.text}</p>`}${s.compare && compare(s.compare)}${s.scene && offices(lang)}
    ${s.nums && pairs('nums', s.nums)}${s.steps && pairs('steps', s.steps)}${s.cards && pairs('cards', s.cards)}${s.table && table(s.table)}${s.points && list(s.points)}
    ${s.pics && html`<div class="shots-of ${s.phones ? 'phones' : s.large ? 'large' : ''}">${s.pics.map(shot)}</div>`}${s.note && html`<p class="note">${s.note}</p>`}</section>`
  return html`<div class="how"><header><h2>${title}</h2><p class="lead">${lead}</p>${facts && pairs('facts', facts)}<p class="links">${w.links.map(link)}${more}</p></header>
    ${picture && shot(picture)}${sections.map(section)}</div>`
}
export const slide = input => input.parentElement.style.setProperty('--cut', input.value + '%') // the handle between before and after
