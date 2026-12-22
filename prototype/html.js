// Builds page content safely: anything put into html`...` is escaped, unless it was itself made with html`...`.
class Markup { constructor(text) { this.text = text } }
const CODES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const safe = v => v instanceof Markup ? v.text : Array.isArray(v) ? v.map(safe).join('') : v == null || v === false ? '' : String(v).replace(/[&<>"']/g, c => CODES[c])
export const html = (parts, ...values) => new Markup(parts.reduce((out, part, i) => out + safe(values[i - 1]) + part))
// the only place content is written into the page; it refuses plain strings
export function render(el, content) {
  if (!(content instanceof Markup)) throw new TypeError('render() needs html`...`')
  el.innerHTML = content.text
}
