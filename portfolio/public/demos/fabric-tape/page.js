import { metre } from "./metre.js";
const root = document.querySelector(".metre"), $ = (s) => document.querySelector(s);
const price = Number(root.dataset.price);
let ar = true, cart = 0;
const tape = await metre(root);
tape.on((m) => {
  $(".note").textContent = "";
  $("[data-length]").textContent = m.toFixed(2);
  const total = Math.round(m * price * 100) / 100;
  $("[data-total]").textContent = Number.isInteger(total) ? total : total.toFixed(2);
  $("[data-pull]").setAttribute("aria-valuetext", ar ? `${m.toFixed(2)} متر، ${total} ريال` : `${m.toFixed(2)} metres, ${total} SAR`);
  $("[data-less]").disabled = m <= tape.min + 1e-6;
  $("[data-more]").disabled = m >= tape.max - 1e-6;
});
$("[data-more]").onclick = () => tape.set(tape.length + tape.step);
$("[data-less]").onclick = () => tape.set(tape.length - tape.step);
// a pretend cart: it counts, and nothing is sent or paid
$(".add").onclick = () => {
  cart += tape.length;
  const now = tape.length.toFixed(2), all = cart.toFixed(2);
  $(".note").textContent = ar ? `أُضيف ${now} متر. في السلة التجريبية ${all} متر.` : `Added ${now} m. The demo cart has ${all} m.`;
};
const speak = () => {
  const key = ar ? "ar" : "en";
  document.documentElement.lang = key; document.documentElement.dir = ar ? "rtl" : "ltr";
  for (const e of document.querySelectorAll("[data-ar]")) e.textContent = e.dataset[key];
  for (const e of document.querySelectorAll("[data-label-ar]")) e.setAttribute("aria-label", ar ? e.dataset.labelAr : e.dataset.labelEn);
  const b = $("[data-language]"); b.textContent = ar ? "English" : "العربية"; b.lang = ar ? "en" : "ar";
  document.title = $("h1").textContent;
  $(".about").href = `/?lang=${key}#files/designs/fabric-tape`;
  tape.set(tape.length);
};
$("[data-language]").onclick = () => { ar = !ar; speak(); };
if (new URLSearchParams(location.search).get("lang") === "en") { ar = false; speak(); }
// one small tug when the page opens, to show that it moves
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !root.hasAttribute("data-film")) {
  let touched = false;
  root.addEventListener("pointerdown", () => { touched = true; }, { once: true });
  root.addEventListener("keydown", () => { touched = true; }, { once: true });
  setTimeout(() => { if (!touched) tape.set(1.25); }, 900);
  setTimeout(() => { if (!touched) tape.set(1); }, 1900);
}
window.tape = tape;
