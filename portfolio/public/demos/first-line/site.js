// The small working parts: date check, lists, booking, WhatsApp note. Nothing here is sent or saved.
{
  const $ = (s, from = document) => from.querySelector(s), $$ = (s, from = document) => [...from.querySelectorAll(s)];
  document.documentElement.classList.add("js");
  const arabic = document.documentElement.lang === "ar";

  const check = $("[data-check]"), lists = $("[data-tabs]"), booking = $("[data-booking]"), done = $("[data-done]");
  const answer = () => {
    const picked = check.elements.vat.value || "idle";
    for (const el of $$("[data-for]", check)) el.hidden = el.dataset.for !== picked;
  };
  if (check) {
    check.addEventListener("change", answer);
    check.addEventListener("submit", (e) => e.preventDefault());
    answer();
  }

  const show = (id) => {
    $(`input[name=ready][value=${id}]`, lists).checked = true;
    for (const el of $$("[data-list]", lists)) el.hidden = el.dataset.list !== id;
  };
  lists?.addEventListener("change", (e) => e.target.name === "ready" && show(e.target.value));

  // The next five working days in Riyadh, Sunday to Thursday, starting tomorrow
  const format = (options) => new Intl.DateTimeFormat(arabic ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { timeZone: "UTC", ...options });
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date()).split("-").map(Number);
  const days = [];
  for (let i = 1; days.length < 5; i++) {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    if (day.getUTCDay() !== 5 && day.getUTCDay() !== 6) days.push(day);
  }
  $("[data-days]")?.append(...days.map((day, i) => {
    const label = document.createElement("label"), input = document.createElement("input"), span = document.createElement("span");
    label.className = "pick";
    Object.assign(input, { type: "radio", name: "day", id: `day-${i}`, value: day.toISOString().slice(0, 10), checked: i === 0 });
    span.textContent = format({ weekday: arabic ? "long" : "short", day: "numeric", month: "long" }).format(day);
    label.append(input, span);
    return label;
  }));

  const digits = (s) => s.replace(/[٠-٩۰-۹]/g, (c) => c.charCodeAt(0) & 15).replace(/\D/g, "").replace(/^(00)?966/, "").replace(/^0?5/, "05");
  const valid = { name: (v) => v.trim().length > 1, phone: (v) => /^05\d{8}$/.test(digits(v)) };
  const test = (name) => {
    const field = booking.elements[name], ok = valid[name](field.value), note = $(`#${name}-error`);
    field.setAttribute("aria-invalid", !ok);
    note.textContent = ok ? "" : note.dataset.text;
    return ok;
  };
  if (booking) for (const name of ["name", "phone"]) booking.elements[name].addEventListener("input", (e) => e.target.hasAttribute("aria-invalid") && test(name));
  booking?.addEventListener("submit", (e) => {
    e.preventDefault();
    const wrong = ["name", "phone"].filter((name) => !test(name));
    if (wrong.length) return booking.elements[wrong[0]].focus();
    const label = (name) => $(`input[name=${name}]:checked + span`, booking).textContent;
    $("[data-when]").textContent = label("day");
    for (const name of ["time", "service"]) $(`[data-what=${name}]`).textContent = label(name);
    $("[data-what=name]").textContent = booking.elements.name.value.trim();
    booking.hidden = true;
    done.hidden = false;
    $("[data-before]").hidden = true;
    done.focus({ preventScroll: true });
    done.scrollIntoView({ block: "nearest" });
  });
  $("[data-again]")?.addEventListener("click", () => {
    done.hidden = true;
    booking.hidden = false;
    $("[data-before]").hidden = false;
    $("input[name=day]:checked", booking).focus();
  });

  // Other pages link here with the service after the #, such as contact.html#returns
  const choose = (id) => { const input = booking && $$("input[name=service]", booking).find((i) => i.value === id); if (input) input.checked = true; };
  choose(location.hash.slice(1));

  addEventListener("click", (e) => {
    const link = e.target.closest("[data-service],[data-wa],.menu a");
    if (!link) return;
    if (link.dataset.service) choose(link.dataset.service);
    if ("wa" in link.dataset) $("[data-dialog]").showModal();
    link.closest(".menu")?.removeAttribute("open");
  });
  addEventListener("click", (e) => { const menu = $(".menu[open]"); if (menu && !menu.contains(e.target)) menu.open = false; });
  addEventListener("keydown", (e) => { const menu = $(".menu[open]"); if (menu && e.key === "Escape") { menu.open = false; $("summary", menu).focus(); } });

  const dock = $(".dock");
  const watch = new IntersectionObserver(([e]) => dock.classList.toggle("away", e.isIntersecting), { rootMargin: "-20% 0px 0px" });
  if (booking) watch.observe($("#booking"));
}
