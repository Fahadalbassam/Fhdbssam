import { sunlight } from "./sunlight.js";
import { clock, shop } from "./hours.js";

// ---- the client's hours. Past midnight is 24 and over. null is a day off. ----
const place = shop({
  zone: "Asia/Riyadh", latitude: 24.71, longitude: 46.68,
  // Sunday to Saturday
  week: [[9, 23], [9, 23], [9, 23], [9, 23], [9, 23], [16, 23], [9, 23]],
});
const LIT = { ar: ["مفتوح", "مغلق"], en: ["OPEN", "CLOSED"] };

const root = document.querySelector(".sun"), $ = (s) => document.querySelector(s), slider = $("#hour");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ar", live = true, today = place.now(), hour = today.hour, word = "", old = "", turned = 1;
const light = await sunlight(root, { day: place.sun(today.date) });

function say() {
  const ar = lang === "ar", { open, next } = place.at(today.day, hour), at = clock(hour, lang);
  const h1 = open
    ? ar ? `${live ? "نستقبلك الآن" : "نستقبلك"} حتى ${clock(open[1], lang)}` : `Open ${live ? "now, " : ""}until ${clock(open[1], lang)}`
    : ar ? `نفتح ${next.when.ar} ${clock(next.from, lang)}` : `We open ${next.when.en} at ${clock(next.from, lang)}`;
  if ($("h1").textContent !== h1) $("h1").textContent = h1;
  $(".words p").textContent = live ? (ar ? `الساعة الآن ${at}` : `It is ${at} now`) : (ar ? `لو جيت الساعة ${at}` : `If you come at ${at}`);
  slider.value = hour; slider.setAttribute("aria-valuetext", `${at}، ${LIT[lang][open ? 0 : 1]}`);
  $(".now").hidden = live;
  return LIT[lang][open ? 0 : 1];
}
function paint(step = 1) {
  const want = say();
  if (want !== word && turned >= 1) { old = word || want; word = want; turned = old === want || still ? 1 : 0; }
  if (turned < 1) turned = Math.min(1, turned + step);
  light?.show(hour, word, old || word, turned);
}
// the clock: moves the sun softly and turns the slats
let goal = hour, last = 0, running = false;
function tick(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
  hour += (goal - hour) * (1 - Math.exp(-dt * 9));
  if (Math.abs(goal - hour) < 0.002) hour = goal;
  paint(dt / 1.5);
  running = hour !== goal || turned < 1 || word !== say();
  if (running) requestAnimationFrame(tick);
}
const go = (h) => { goal = h; if (still) { hour = h; paint(); } else if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };

function dress() {
  const ar = lang === "ar", open = place.week[today.day], set = (e, h) => { e.style.insetInlineStart = `calc(16px + ${(h - 4) / 24} * (100% - 32px))`; };
  document.documentElement.lang = lang; document.documentElement.dir = ar ? "rtl" : "ltr";
  for (const e of document.querySelectorAll("[data-ar]")) e.textContent = e.dataset[lang];
  $(".note").textContent = ""; $(".about").href = `/?lang=${lang}#files/designs/sunlight-sign`;
  const b = $("[data-language]"); b.textContent = ar ? "English" : "العربية"; b.lang = ar ? "en" : "ar";
  $(".hours").hidden = !open;
  for (const s of ["[data-opens]", "[data-closes]"]) $(s).textContent = "";
  if (open) {
    set($(".hours"), open[0]); $(".hours").style.width = `calc(${(open[1] - open[0]) / 24} * (100% - 32px))`;
    set($("[data-opens]"), open[0]); $("[data-opens]").textContent = clock(open[0], lang);
    set($("[data-closes]"), open[1]); $("[data-closes]").textContent = clock(open[1], lang);
  }
}
dress(); paint();
slider.oninput = () => { live = false; go(Number(slider.value)); };
slider.onkeydown = (e) => {
  const by = { ArrowLeft: lang === "ar" ? 0.25 : -0.25, ArrowRight: lang === "ar" ? -0.25 : 0.25, ArrowUp: 0.25, ArrowDown: -0.25 }[e.key];
  if (!by) return;
  e.preventDefault(); live = false; go(Math.min(28, Math.max(4, Math.round((goal + by) * 4) / 4)));
};
$(".now").onclick = () => { today = place.now(); live = true; go(today.hour); slider.focus(); };
// nothing is booked here: it only says so
const NOTE = { ar: "هذا نموذج تصوّري، فلم يُحجز شيء.", en: "This is a concept, so nothing was booked." };
$(".book").onclick = () => { $(".note").textContent = NOTE[lang]; };
$("[data-language]").onclick = () => { lang = lang === "ar" ? "en" : "ar"; dress(); go(goal); };
setInterval(() => { if (live && !running) { today = place.now(); go(today.hour); } }, 30000);

// once, when the page opens: the sun runs from dawn to this moment
if (!still && !root.hasAttribute("data-film")) {
  const to = hour, t0 = performance.now(), from = 4.6, long = 900 + Math.min(1, (to - from) / 12) * 1900;
  let touched = false;
  const stop = () => { touched = true; };
  addEventListener("pointerdown", stop, { once: true }); addEventListener("keydown", stop, { once: true });
  running = true; hour = from; word = ""; turned = 1;
  let before = t0;
  const run = (t) => {
    if (touched) { goal = live ? to : goal; last = t; requestAnimationFrame(tick); return; }
    const k = Math.min(1, Math.max(0, (t - t0) / long)), e = k * k * (3 - 2 * k);
    hour = from + (to - from) * e; paint((t - before) / 1000 / 1.1); before = t;
    if (k < 1) requestAnimationFrame(run); else { goal = to; last = t; requestAnimationFrame(tick); }
  };
  requestAnimationFrame(run);
}
window.sun = {
  where: () => light?.where(),
  set(h, now = false) { live = now; goal = hour = h; word = ""; turned = 1; paint(); light?.draw(); },
  advance(h, dt, draw = true) { live = false; hour = goal = h; paint(dt / 1.5); if (draw) light?.draw(); },
  get hour() { return hour; }, get goal() { return goal; }, get word() { return word; }, setDay(d) { today = { ...today, day: d }; dress(); },
};
