// Lays the CV out as a document. The page on the site and the PDF are both made from this.
import './cv.css'
import { html } from './html.js'
import { PORTFOLIO } from './addresses.js'

export const EMAIL = 'fhdbssam@gmail.com'
export const PHONE = '+966 53 923 0009'
const LINKS = [[PHONE, `tel:${PHONE.replaceAll(' ', '')}`], [EMAIL, `mailto:${EMAIL}`], ['Portfolio', PORTFOLIO], ['GitHub', 'https://github.com/Fahadalbassam'], ['LinkedIn', 'https://www.linkedin.com/in/fahad-albassam-2a489727b/']]
const section = s => html`<section class="${s.short ? 'short' : ''}"><h3>${s.title}</h3>${s.items.map(i => html`<div class="entry">${i.title && html`<h4>${i.title}${i.by && html` <span class="by">* ${i.by}</span>`}</h4>`}${i.note && html`<p class="note">${i.note}</p>`}
  ${i.points && html`<ul>${i.points.map(p => html`<li>${p}</li>`)}</ul>`}</div>`)}</section>`
export const cvPage = c => html`<div class="doc"><header><h2>${c.name}</h2><p>${c.place}${LINKS.map(([name, href]) => html`<span aria-hidden="true"> | </span><a href="${href}" target="_blank" rel="noopener noreferrer"><bdi>${name}</bdi></a>`)}</p></header>
  <p class="summary">${c.summary}</p>${c.sections.map(section)}</div>`
export const cvFile = lang => lang === 'ar' ? '/cv/Fahad_Al-Bassam_CV_Arabic.pdf' : '/cv/Fahad_Al-Bassam_CV.pdf'
