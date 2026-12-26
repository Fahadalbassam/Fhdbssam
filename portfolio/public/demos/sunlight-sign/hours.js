// Opening hours, the shop's own clock, and the real sunrise and sunset for its city.

const DAYS = { ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"], en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] };
const rad = Math.PI / 180;

/** 16.5 becomes "4:30 عصرًا" or "4:30 pm" */
export function clock(hour, lang) {
  const all = Math.round((((hour % 24) + 24) % 24) * 60) % 1440, h = Math.floor(all / 60), m = all % 60;
  const digits = `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
  if (lang === "en") return `${digits}\u00a0${h < 12 ? "am" : "pm"}`;
  return `${digits}\u00a0${h < 4 ? "ليلًا" : h < 6 ? "فجرًا" : h < 12 ? "صباحًا" : h < 15 ? "ظهرًا" : h < 17 ? "عصرًا" : "مساءً"}`;
}

export function shop({ zone, latitude, longitude, week }) {
  const parts = (date) => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(date).map((p) => [p.type, Number(p.value)]));
  return {
    week,
    /** The shop's day of the week and hour. The small hours count as the night before, so 1 am is 25. */
    now(date = new Date()) {
      const p = parts(date), late = p.hour < 4;
      const day = (new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() + (late ? 6 : 0)) % 7;
      return { date, day, hour: p.hour + p.minute / 60 + (late ? 24 : 0) };
    },
    /** open: that day's hours if the shop is open at this hour. next: when it opens again. */
    at(day, hour) {
      const today = week[day];
      if (today && hour >= today[0] && hour < today[1]) return { open: today };
      for (let i = 0; i < 8; i++) {
        const d = (day + i) % 7, h = week[d];
        if (!h || (i === 0 && hour >= h[0])) continue;
        const soon = hour >= 24 ? i - 1 : i;   // after midnight, "tomorrow" is already today
        const when = soon === 0 ? { ar: "اليوم", en: "today" } : soon === 1 ? { ar: "بكرة", en: "tomorrow" } : { ar: DAYS.ar[d], en: DAYS.en[d] };
        return { open: null, next: { from: h[0], when } };
      }
      return { open: null, next: { from: 9, when: { ar: "قريبًا", en: "soon" } } };
    },
    /** Sunrise and sunset on the shop's clock, good to a few minutes */
    sun(date = new Date()) {
      const p = parts(date), n = Math.floor((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(p.year, 0, 0)) / 864e5);
      const away = (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(date / 6e4) * 6e4) / 36e5;
      const b = ((n - 81) * 360 * rad) / 365, late = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
      const tilt = -23.44 * Math.cos(((n + 10) * 360 * rad) / 365) * rad, lat = latitude * rad;
      const half = Math.acos(Math.min(1, Math.max(-1, (Math.sin(-0.833 * rad) - Math.sin(lat) * Math.sin(tilt)) / (Math.cos(lat) * Math.cos(tilt))))) / rad / 15;
      const noon = 12 + away - longitude / 15 - late / 60;
      return [noon - half, noon + half];
    },
  };
}
