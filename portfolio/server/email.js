// How the emails look. Mail apps ignore style sheets and drop the page's own direction, so it is tables, inline styles, and a direction on the outer table.
import { PORTFOLIO } from '../addresses.js'
import { html } from '../html.js'
import { QUOTE, ALWAYS_NOT, GOOD_TO_KNOW, lines, total, days } from '../estimate/rules.js'
import { wording } from '../estimate/brief.js'

const INK = '#111318', SOFT = '#5b606b', LINE = '#dcdfe5'
const FONT = "font-family:'Segoe UI',-apple-system,Roboto,Tahoma,Arial,sans-serif"

// intro is a list of paragraphs, brief is the heading above the prices, button is [text, address], and foot is the small line at the end
export function letter({ s, lang, from, preview, title, intro, brief, button, foot }) {
  const { t, money, daysText, lineName, facts } = wording(lang), rtl = lang === 'ar', quote = s.site === QUOTE.id
  const start = rtl ? 'right' : 'left', end = rtl ? 'left' : 'right', dir = rtl ? 'rtl' : 'ltr'
  const line = (extra = '') => `${FONT};padding:12px 0;border-top:1px solid ${LINE};vertical-align:top;${extra}`
  const heading = text => html`<h2 style="${FONT};margin:32px 0 10px;font-size:17px;line-height:1.5;font-weight:600;color:${INK}">${text}</h2>`
  const table = body => html`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse">${body}</table>`
  const small = text => html`<div style="margin-top:4px;font-size:14px;line-height:1.6;color:${SOFT}">${text}</div>`
  const list = items => html`<ul style="${FONT};margin:0;padding:0 20px;font-size:14px;line-height:1.7;color:${SOFT}">${items.map(i => html`<li>${t(i)}</li>`)}</ul>`
  const semi = rtl ? '؛ ' : '; '
  const row = (name, value) => html`<tr><td align="${start}" style="${line(`font-size:15px;line-height:1.6;color:${INK}`)}">${name}</td><td align="${end}" style="${line(`padding-${start}:16px;font-size:15px;line-height:1.6;color:${INK};white-space:nowrap`)}">${value}</td></tr>`
  const prices = quote ? table(row(t(QUOTE.name), t('Request a quote'))) : html`${table(html`${lines(s).map(l => row(html`<b style="font-weight:600">${lineName(l)}</b>${l.included ? small(`${t('Included')}: ${l.included.map(t).join(semi)}`) : ''}${l.not ? small(`${t('Not included')}: ${l.not.map(t).join(semi)}`) : ''}`, money(l.price)))}
    <tr><td align="${start}" style="${line(`border-top:2px solid ${INK};font-size:15px;color:${INK}`)}">${t('Estimated price')}</td><td align="${end}" style="${line(`border-top:2px solid ${INK};font-size:24px;line-height:1.2;font-weight:600;color:${INK};white-space:nowrap`)}">${money(total(s))}</td></tr>`)}
    <p style="${FONT};margin:0;font-size:14px;line-height:1.6;color:${SOFT}">${t('Usually takes')}: ${daysText(days(s))} ${t('once I have your content')}</p>`
  const known = facts(s, from).map(([name, value]) => html`<tr><td align="${start}" width="34%" style="${line(`font-size:15px;line-height:1.6;color:${SOFT}`)}">${t(name)}</td><td align="${start}" style="${line(`font-size:15px;line-height:1.6;color:${INK};word-break:break-word`)}"><bdi>${value}</bdi></td></tr>`)
  return html`<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title></head><body style="margin:0;padding:0;background:#f4f5f7">
<div style="display:none;max-height:0;overflow:hidden">${preview}</div>
<table role="presentation" dir="${dir}" lang="${lang}" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f5f7"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" dir="${dir}" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;table-layout:fixed;background:#ffffff;border:1px solid ${LINE};border-radius:16px;border-collapse:separate"><tr><td align="${start}" style="${FONT};padding:28px 24px 32px;color:${INK};overflow-wrap:anywhere;word-break:break-word">
<a href="${PORTFOLIO}" style="${FONT};font-size:16px;font-weight:600;color:${INK};text-decoration:none">${t('Fahad Al-Bassam')}</a>
<h1 style="${FONT};margin:28px 0 12px;font-size:26px;line-height:1.35;font-weight:600;color:${INK}">${title}</h1>
${intro.map(p => html`<p style="${FONT};margin:0 0 12px;font-size:16px;line-height:1.7;color:${INK}">${p}</p>`)}
${button ? html`<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:20px"><tr><td style="background:${INK};border-radius:999px"><a href="${button[1]}" style="${FONT};display:inline-block;padding:12px 24px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none">${button[0]}</a></td></tr></table>` : ''}
${heading(brief)}${prices}
${heading(t('Details'))}${table(known)}
${s.note.trim() ? html`${heading(t('Note'))}<p dir="auto" style="${FONT};margin:0;font-size:15px;line-height:1.7;color:${INK};white-space:pre-line">${s.note.trim()}</p>` : ''}
${quote ? '' : html`${heading(t('Not included in the price'))}${list(ALWAYS_NOT)}${heading(t('Good to know'))}${list(GOOD_TO_KNOW)}`}
${foot ? html`<p style="${FONT};margin:32px 0 0;padding-top:16px;border-top:1px solid ${LINE};font-size:13px;line-height:1.6;color:${SOFT}">${foot}</p>` : ''}
</td></tr></table></td></tr></table></body></html>`.text
}
