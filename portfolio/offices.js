// Two offices, before and with Selah: the scene in Selah's story. The visitor switches between the two views and walks through the steps.
// In Arabic the drawing is mirrored, so the story runs from right to left, and every word is turned back so it stays readable. Browsers mirror the ‹ › signs themselves.
import { html, render } from './html.js'

const TEXT = {
  en: {
    views: ['Before Selah', 'With Selah'], back: 'Previous step', next: 'Next step', play: 'Play', pause: 'Pause',
    before: ['Before.', 'The report is handed over and lands on a shelf. Nobody is named, nothing has a date, and the firm can only ask for updates by email and phone.'],
    steps: [['Selah sits between the two offices.', 'One shared place. It does not do the consulting, it connects it.'], ['Each recommendation becomes actions,', 'each with one owner and one due date.'], ['The owner sends evidence, not just a claim.', 'The action now reads “Waiting for firm”.'], ['The consultant reviews it.', 'Only a consultant’s acceptance makes it verified, never the client’s own update or the AI.'], ['Late work raises an alert,', 'and both sides see the same counts. Nobody has to chase.']],
    firm: 'Consulting firm', client: 'Client company', consultants: 'Consultants', owner: 'Owner', follow: 'Follow-up', report: 'REPORT', who: 'Who does this?', when: 'By when?', mine: 'Is it my job?', update: 'Any update?', status: 'Status', q: '?',
    selah: 'Selah', counts: 'Same counts on both sides', verified: 'verified', idle: 'not started', late: 'late', a1: 'Draft charter', d1: 'Due 18 Nov', a2: 'Name members', d2: 'Due 25 Nov', a3: 'Set meetings', d3: 'Due 2 Dec', c0: 'Not started', cw: 'Waiting for firm', cok: 'Verified', cp: 'In progress', cl: 'Late', charter: 'CHARTER', stamp: 'VERIFIED', alert: 'Alert: 1 is late',
  },
  ar: {
    views: ['قبل صِلة', 'مع صِلة'], back: 'الخطوة السابقة', next: 'الخطوة التالية', play: 'تشغيل', pause: 'إيقاف',
    before: ['قبل.', 'يُسلَّم التقرير ثم يوضع على الرف. لا مسؤول ولا موعد، ولا تملك الشركة إلا أن تسأل بالبريد والهاتف.'],
    steps: [['صِلة بين المكتبين.', 'مكان واحد مشترك. لا تقدّم الاستشارة، بل تصل بين الطرفين.'], ['تتحول كل توصية إلى إجراءات،', 'لكل إجراء مسؤول واحد وموعد واحد.'], ['يرسل المسؤول دليلًا، لا مجرد كلام.', 'تصبح حالة الإجراء «بانتظار الشركة».'], ['يراجعه المستشار.', 'لا يصبح متحققًا منه إلا بقبول المستشار، لا بتحديث العميل ولا بالذكاء الاصطناعي.'], ['التأخير يرسل تنبيهًا،', 'ويرى الطرفان الأرقام نفسها. لا أحد يلاحق أحدًا.']],
    firm: 'شركة الاستشارات', client: 'شركة العميل', consultants: 'المستشارون', owner: 'مسؤول', follow: 'المتابعة', report: 'تقرير', who: 'من ينفّذ هذا؟', when: 'متى؟', mine: 'هل هذا عملي؟', update: 'هل من جديد؟', status: 'الحالة', q: '؟',
    selah: 'صِلة', counts: 'الأرقام نفسها للطرفين', verified: 'متحقق', idle: 'لم يبدأ', late: 'متأخر', a1: 'كتابة اللائحة', d1: '18 نوفمبر', a2: 'تسمية الأعضاء', d2: '25 نوفمبر', a3: 'تحديد الاجتماعات', d3: '2 ديسمبر', c0: 'لم يبدأ', cw: 'بانتظار الشركة', cok: 'متحقق منه', cp: 'قيد التنفيذ', cl: 'متأخر', charter: 'لائحة', stamp: 'معتمد', alert: 'تنبيه: 1 متأخر',
  },
}
const windows = (xs, w) => xs.map(x => html`<rect x="${x}" y="172" width="${w}" height="30" rx="7"/>`)
const person = x => html`<circle cx="${x}" cy="398" r="23"/><path d="M${x - 38},520 v-50 a38,38 0 0 1 76,0 v50z"/>`
const lines = (x, y, widths) => widths.map((w, i) => html`<rect class="ink" x="${x}" y="${y + i * 10}" width="${w}" height="4"/>`)
const FOCUS = [780, 1280, 1110, 1110, 780] // what each step is about, for screens too narrow to show all of it

export function offices(lang) {
  const w = TEXT[lang], ar = lang === 'ar'
  const say = (x, y, words, cls, turn = 0) => html`<text class="${cls}" transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${ar ? ' scale(-1 1)' : ''}">${words}</text>`
  const bubble = (x, y, width, words, cls = '') => html`<rect class="bub ${cls}" x="${x}" y="${y}" width="${width}" height="40" rx="12"/>${say(x + width / 2, y + 26, words, 'said ' + cls)}`
  const chip = (x, width, words, cls) => html`<rect class="${cls}" x="${x}" y="300" width="${width}" height="28" rx="14"/>${say(x + width / 2, 319, words, 'chip ' + cls)}`
  const card = (x, name, due, chips) => html`<g data-from="1"><rect class="card" x="${x}" y="226" width="160" height="128" rx="12"/>${say(x + 14, 254, name, 'name')}${say(x + 14, 277, due, 'due')}${chips}</g>`
  const count = (x, words) => html`${say(x, 298, '1', 'big')}${say(x, 322, words, 'due')}`
  return html`<div class="offices" data-view="before" data-step="0">
    <div class="views">${w.views.map((v, i) => html`<button data-view-to="${i ? 'with' : 'before'}" aria-pressed="${i === 0}">${v}</button>`)}</div>
    <div class="scene"><svg viewBox="0 130 1600 470" aria-hidden="true"><g ${ar && html`transform="translate(1600 0) scale(-1 1)"`}>
      <path class="ground" d="M20 520H1580"/><rect class="house" x="60" y="150" width="500" height="370" rx="22"/><rect class="house" x="1000" y="150" width="560" height="370" rx="22"/>
      <g class="windows">${windows([92, 206, 320, 434], 94)}${windows([1032, 1134, 1236, 1338, 1440], 88)}</g>
      <g class="firm">${person(200)}${person(420)}</g><g class="staff">${person(1110)}${person(1280)}${person(1450)}</g>
      <g class="top"><rect x="120" y="452" width="230" height="10" rx="4"/>${[1050, 1220, 1390].map(x => html`<rect x="${x}" y="452" width="120" height="10" rx="4"/>`)}</g><g class="desk"><rect x="130" y="462" width="210" height="58"/>${[1058, 1228, 1398].map(x => html`<rect x="${x}" y="462" width="104" height="58"/>`)}</g>
      <rect class="screen" x="262" y="398" width="70" height="48" rx="6"/><g class="green"><rect x="272" y="410" width="34" height="5" rx="2"/><rect x="272" y="421" width="48" height="5" rx="2"/></g>
      <rect class="pot" x="488" y="484" width="32" height="36" rx="5"/><g class="green"><ellipse cx="504" cy="462" rx="11" ry="27"/><ellipse cx="488" cy="470" rx="9" ry="21" transform="rotate(-28 488 470)"/><ellipse cx="520" cy="470" rx="9" ry="21" transform="rotate(28 520 470)"/></g>
      ${say(310, 584, w.firm, 'sign')}${say(1280, 584, w.client, 'sign')}
      <g class="is-before">
        <path class="shelf" d="M1380 290H1530"/><rect class="pot" x="1392" y="244" width="13" height="44" rx="2"/><rect class="pot" x="1409" y="254" width="11" height="34" rx="2"/>
        <g transform="rotate(-8 1470 255)"><rect class="paper" x="1440" y="218" width="58" height="72" rx="4"/>${lines(1450, 232, [38, 32, 36])}${say(1469, 281, w.report, 'tiny')}</g>
        ${bubble(1032, 300, 160, w.who)}${bubble(1210, 250, 130, w.when)}${bubble(1380, 318, 150, w.mine)}${bubble(130, 300, 150, w.update, 'dark')}
        <path class="mail" d="M570 330C700 300 880 300 990 330M990 380C880 410 700 410 570 380"/><rect class="board" x="676" y="226" width="248" height="106" rx="14"/>${say(800, 260, w.status, 'role')}${say(800, 312, w.q, 'sign huge')}
      </g>
      <g class="is-with">
        ${say(310, 546, w.consultants, 'role')}${say(1110, 546, w.owner, 'role')}${say(1280, 546, w.owner, 'role')}${say(1450, 546, w.follow, 'role')}
        <path class="beam" d="M560 420H1000"/><path class="flow" d="M560 420H1000"/><circle class="green" cx="780" cy="420" r="62"/><path class="chain" transform="translate(752 392) scale(1.12)" d="M21 28a11 11 0 0 0 16 0l8-8a11 11 0 0 0-16-16l-3 3M29 21a11 11 0 0 0-16 0l-8 8a11 11 0 0 0 16 16l3-3"/>${say(780, 512, w.selah, 'sign')}
        <g data-from="4"><rect class="card strong" x="630" y="222" width="300" height="118" rx="14"/>${say(650, 252, w.counts, 'name green')}${count(650, w.verified)}${count(750, w.idle)}${count(850, w.late)}</g>
        ${card(1030, w.a1, w.d1, html`<g data-from="1" data-to="1">${chip(1044, 104, w.c0, 'plain')}</g><g data-from="2" data-to="2">${chip(1044, 132, w.cw, 'dark')}</g><g data-from="3">${chip(1044, 104, w.cok, 'green')}</g>`)}
        ${card(1200, w.a2, w.d2, html`<g data-to="3">${chip(1214, 104, w.cp, 'plain')}</g><g data-from="4">${chip(1214, 76, w.cl, 'red')}</g>`)}
        ${card(1370, w.a3, w.d3, html`<g>${chip(1384, 104, w.c0, 'plain')}</g>`)}
        <g class="file" data-from="2"><rect class="paper" x="-29" y="-36" width="58" height="72" rx="4"/>${lines(-19, -22, [38, 30])}${say(0, 26, w.charter, 'tiny')}<g data-from="3"><rect class="stamp" x="-44" y="-12" width="88" height="26" rx="5" transform="rotate(-12)"/>${say(0, 6, w.stamp, 'stamped', -12)}</g></g>
        <g data-from="4"><circle class="red" cx="1280" cy="200" r="22"/><path class="bell" d="M1272 196a8 8 0 0 1 16 0c0 9 4 10 4 10h-24s4-1 4-10M1277 211a3 3 0 0 0 6 0"/>${bubble(110, 300, 180, w.alert, 'dark')}</g>
      </g></g></svg></div>
    <p class="said-now" aria-live="polite"><b>${w.before[0]}</b> ${w.before[1]}</p>
    <div class="walk" hidden><button data-walk="-1" aria-label="${w.back}">‹</button><span aria-hidden="true">${w.steps.map(() => html`<i></i>`)}</span><button data-walk="1" aria-label="${w.next}">›</button><button data-play>${w.play}</button></div></div>`
}

const running = new WeakMap() // the scenes that are playing by themselves
export function stopOffices(page) { for (const scene of page.querySelectorAll('.offices')) stop(scene) }
const words = scene => TEXT[scene.closest('[lang]').lang === 'ar' ? 'ar' : 'en']
function stop(scene) { clearInterval(running.get(scene)); running.delete(scene); scene.querySelector('[data-play]').textContent = words(scene).play }
function show(scene, view, step) {
  const w = words(scene), on = view === 'with', [strong, rest] = on ? w.steps[step] : w.before, box = scene.querySelector('.scene')
  Object.assign(scene.dataset, { view, step })
  for (const b of scene.querySelectorAll('[data-view-to]')) b.setAttribute('aria-pressed', b.dataset.viewTo === view)
  for (const g of scene.querySelectorAll('[data-from], [data-to]')) g.classList.toggle('off', step < +(g.dataset.from ?? 0) || step > +(g.dataset.to ?? 9))
  scene.querySelector('.walk').hidden = !on
  scene.querySelectorAll('.walk i').forEach((dot, i) => dot.classList.toggle('on', i === step))
  render(scene.querySelector('.said-now'), html`<b>${strong}</b> ${rest}`)
  const x = on ? FOCUS[step] : 800, wide = box.scrollWidth, from = w === TEXT.ar ? -x : x
  if (wide > box.clientWidth) box.scrollTo({ left: from / 1600 * wide + (w === TEXT.ar ? 1 : -1) * box.clientWidth / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
export function pressOffices(target) { // a press anywhere on the page; does nothing unless it was on the scene's own buttons
  const b = target.closest('.offices button'); if (!b) return
  const scene = b.closest('.offices'), last = words(scene).steps.length - 1, step = +scene.dataset.step, playing = running.has(scene)
  stop(scene)
  if (b.dataset.viewTo) return show(scene, b.dataset.viewTo, 0)
  if (b.dataset.walk) return show(scene, 'with', Math.min(last, Math.max(0, step + +b.dataset.walk)))
  if (playing) return
  if (step === last) show(scene, 'with', 0)
  b.textContent = words(scene).pause
  running.set(scene, setInterval(() => { const next = +scene.dataset.step + 1; if (next > last || !scene.isConnected) stop(scene); else { show(scene, 'with', next); if (next === last) stop(scene) } }, 2600))
}
