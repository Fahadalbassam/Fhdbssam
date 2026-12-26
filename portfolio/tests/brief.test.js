// The form's server: nothing is really sent here, Cloudflare and Resend are played by stand-ins.
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import worker, { emails, read } from '../server/worker.js'

const good = { site: 'landing', language: 'ar', pages: ['contact'], add: ['calendar'], who: 'Sara', email: 'sara@example.com', name: 'Rose', note: 'Soon please', lang: 'en', from: 'first-line', token: 'x' }
let kept
const env = { INBOX: { add: async b => { kept.push(b); return 'abc123' } }, TURNSTILE_SECRET: 's', RESEND_API_KEY: 'k', ASSETS: { fetch: () => new Response('file') } }
let calls, check, mail
globalThis.fetch = async (url, o) => { calls.push([String(url), o]); return String(url).includes('siteverify') ? Response.json(check) : new Response('{}', { status: mail }) }
beforeEach(() => { kept = []; calls = []; mail = 200; check = { success: true, action: 'brief', hostname: 'fhdbssam.com' } })
const post = (body, headers = {}, e = env) => worker.fetch(new Request('https://fhdbssam.com/api/brief', { method: 'POST', headers: { Origin: 'https://fhdbssam.com', 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }), e)

test('a brief goes to me and a copy goes to the sender, in one call', async () => {
  const r = await post({ ...good, total: 1 }); assert.equal(r.status, 200); assert.equal(calls.length, 2)
  const [mine, theirs] = JSON.parse(calls[1][1].body)
  assert.deepEqual([mine.to, mine.reply_to, theirs.to, theirs.reply_to], [['fhdbssam@gmail.com'], 'sara@example.com', ['sara@example.com'], 'fhdbssam@gmail.com'])
  for (const m of [mine, theirs]) { assert.match(m.from, /<hello@fhdbssam\.com>$/); assert.match(m.text, /SAR 925/); assert.match(m.html, /SAR 925/) }
  assert.match(theirs.text, /usually reply within a day/); assert.doesNotMatch(theirs.text, /Hi Fahad|after you review/)
})
test('both emails follow the language of the page', () => {
  const [mine, theirs] = emails(read({ ...good, who: 'سارة', lang: 'ar' })); assert.equal(mine.subject, 'ملخص موقع جديد: سارة، 925 ريال'); assert.equal(emails(read({ ...good, who: 'سارة', lang: 'ar', site: 'quote' }))[0].subject, 'ملخص موقع جديد: سارة، طلب عرض سعر'); assert.equal(emails(read(good))[0].subject, 'New website brief: Sara, SAR 925'); assert.match(theirs.subject, /وصلني/); assert.match(theirs.text, /925 ريال/); assert.match(theirs.html, /dir="rtl"/)
})
test('text cannot become code, and links are not passed on to a stranger', () => {
  const [mine, theirs] = emails(read({ ...good, name: '<b>x</b>', note: 'win at evil.com now' }))
  assert.doesNotMatch(mine.html + theirs.html, /<b>x/); assert.match(mine.text, /evil\.com/); assert.doesNotMatch(theirs.text + theirs.html, /evil\.com/)
})
test('wrong answers are refused before anything is asked of anyone', async () => {
  for (const [bad, error] of [[{ who: '' }, 'who'], [{ who: 'a.com' }, 'who'], [{ who: 'x'.repeat(81) }, 'brief'], [{ email: 'no' }, 'email'], [{ email: 'a@b.co, c@d.co' }, 'email'], [{ email: 'a@b.co\nBcc: c@d.co' }, 'email'], [{ email: 5 }, 'brief'], [{ site: 'free' }, 'brief'], [{ language: 'fr' }, 'brief'], [{ pages: ['x'] }, 'brief'], [{ pages: ['faq', 'faq'] }, 'brief'], [{ pages: ['faq', 'team', 'about'] }, 'brief'], [{ add: 'form' }, 'brief'], [{ note: 'x'.repeat(601) }, 'brief'], [{ site: 'quote', pages: [], add: [], note: ' ' }, 'note']]) {
    const r = await post({ ...good, ...bad }); assert.equal(r.status, 400, JSON.stringify(bad)); assert.equal((await r.json()).error, error, JSON.stringify(bad))
  }
  for (const body of ['', 'null', '[]', '{', '7']) assert.equal((await post(body)).status, 400, body)
  assert.equal((await post(' '.repeat(20_001))).status, 413); assert.equal(calls.length, 0)
})
test('only this site, and only a checked person, can send', async () => {
  assert.equal((await post(good, { Origin: 'https://evil.com' })).status, 403); assert.equal((await post(good, { 'Content-Type': 'text/plain' })).status, 403); assert.equal((await post({ ...good, token: '' })).status, 403); assert.equal(calls.length, 0)
  for (const no of [{ success: false }, { action: 'other' }, { hostname: 'localhost' }]) { check = { success: true, action: 'brief', hostname: 'fhdbssam.com', ...no }; calls = []; assert.equal((await post(good)).status, 403); assert.equal(calls.length, 1) }
})
test('a failure says so, and never leaks why', async () => {
  mail = 422; const r = await post(good); assert.equal(r.status, 502); assert.deepEqual(await r.json(), { error: 'send' })
  assert.equal((await post(good, {}, { ...env, RESEND_API_KEY: undefined })).status, 503)
})
test('everything else is a file', async () => {
  assert.equal(await (await worker.fetch(new Request('https://fhdbssam.com/'), env)).text(), 'file')
  assert.equal((await worker.fetch(new Request('https://fhdbssam.com/api/brief'), env)).status, 405)
})
test('a quote request has no price', () => { const [mine] = emails(read({ ...good, site: 'quote' })); assert.match(mine.subject, /quote request/); assert.doesNotMatch(mine.text, /Estimated price/) })
test('a brief is kept for the invoice page, in both languages, with prices added up here', async () => {
  assert.equal((await post({ ...good, total: 1 })).status, 200); const [b] = kept, [mine, theirs] = JSON.parse(calls[1][1].body)
  assert.deepEqual([b.who, b.email, b.total, b.quote, b.rounds, b.title], ['Sara', 'sara@example.com', 925, false, 2, 'Landing page']); assert.equal(b.items.reduce((n, i) => n + i.price, 0), b.total)
  for (const i of b.items) { assert.match(i.name[0], /[\u0600-\u06ff]/); assert.doesNotMatch(i.name[1] + i.note[1], /[\u0600-\u06ff]/); assert.ok(i.note[0] && i.note[1]) }
  assert.match(mine.text + mine.html, /invoices\.fhdbssam\.com\/#request-abc123/); assert.doesNotMatch(theirs.text + theirs.html, /invoices\./)
})
test('if the invoice page cannot be reached, the emails still go and mine says so', async () => {
  for (const INBOX of [undefined, { add: async () => { throw new Error('down') } }]) { calls = []; assert.equal((await post(good, {}, { ...env, INBOX })).status, 200); const [mine, theirs] = JSON.parse(calls[1][1].body); assert.match(mine.text, /not on your invoice page/); assert.doesNotMatch(theirs.text, /invoice page/) }
})
test('a refused brief is not kept', async () => { check = { success: false }; await post(good); await post({ ...good, who: '' }); assert.equal(kept.length, 0) })
