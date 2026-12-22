// What the old TV shows for each project. draw(c, w, h, t) paints one frame at t seconds.
const FONT = '"Segoe UI", Tahoma, sans-serif'
const text = (c, s, x, y, size, color, { weight = 400, align = 'center', dir = 'ltr', spacing = 0, max } = {}) => {
  c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.textAlign = align; c.direction = dir; c.letterSpacing = spacing + 'px'; c.fillText(s, x, y, max); c.letterSpacing = '0px'
}
const panel = (c, x, y, w, h, r, fill, stroke) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.stroke() } }
const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k)
const layer = (w, h, paint) => { const el = document.createElement('canvas'); el.width = w; el.height = h; paint(el.getContext('2d')); return el } // painted once, reused every frame

// the agentX poster, redrawn for a 4:3 screen, without the team section
export function suhail({ logo, steps }) {
  const NAVY = '#1f3570', GREEN = '#1f7f5c', names = ['أحداث الشحنة', 'الرسم المعرفي', 'كشف الشذوذ', '4 وكلاء تحقيق', 'السياسة تقرر', 'إجراء أو موظف']
  const at = i => 932 - i * 168
  let base
  return (c, w, h, t) => {
    base ??= layer(w, h, b => {
      const g = b.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dcefe6'); b.fillStyle = g; b.fillRect(0, 0, w, h)
      const lw = 500, lh = lw * logo.height / logo.width; b.drawImage(logo, (w - lw) / 2, 42, lw, lh)
      text(b, 'SUHAIL', w / 2 + 12, 244, 44, GREEN, { weight: 700, spacing: 24 })
      text(b, 'محرك الوكلاء لإدارة التعثر اللوجستي', w / 2, 306, 44, NAVY, { weight: 700, dir: 'rtl' })
      text(b, 'يحقق في الشحنة المتعثرة قبل أن تصبح شكوى', w / 2, 352, 30, '#4c5b7d', { dir: 'rtl' })
      panel(b, 28, 382, w - 56, 180, 26, '#ffffff', '#d5e3dd')
      names.forEach((n, i) => {
        b.save(); b.beginPath(); b.arc(at(i), 450, 48, 0, 7); b.clip(); b.drawImage(steps, i * 220, 0, 220, 220, at(i) - 50, 400, 100, 100); b.restore()
        text(b, n, at(i), 538, 24, NAVY, { weight: 700, dir: 'rtl', max: 156 })
      })
      ;[['أقل من دقيقة', 'بدلًا من 5 أيام عمل'], ['~46 ثانية', 'للحالة الواحدة'], ['17 دقيقة', 'ليوم كامل، 430 حالة']].forEach(([a, d], i) => {
        const x = w - 28 - (i + 1) * 312 - i * 16
        panel(b, x, 584, 312, 146, 24, '#ecf8f2', '#bfe0d0'); text(b, a, x + 156, 650, 46, GREEN, { weight: 700, dir: 'rtl' }); text(b, d, x + 156, 698, 28, NAVY, { dir: 'rtl' })
      })
    })
    c.drawImage(base, 0, 0)
    const k = t / 0.9 % 7, i = Math.min(5, Math.floor(k)), slide = i < 5 ? ease((k - i - 0.55) / 0.45) : 0 // a shipment moving through the steps
    c.strokeStyle = GREEN; c.lineWidth = 7; c.beginPath(); c.arc(at(i) - 168 * slide, 450, 53, 0, 7); c.stroke()
  }
}

// a week on the registrar's desk, then the same week after Jadwal. An example, not real data.
export function farq(t, rtl) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu'], X = rtl ? 30 : 104, Y = 206, CW = 178, RH = 66
  const blocks = [ // name, colour, [day, start, hours] before, [day, start] after
    ['Networks', '#3b6fb6', [0, 8, 2], [0, 8]], ['AI', '#7a5bb0', [0, 13, 2], [0, 10]], ['Databases', '#2f8a68', [1, 9, 2], [1, 8]], ['Statistics', '#c2483c', [1, 10, 2], [1, 10]],
    ['Mobile', '#c98a1b', [2, 8, 1], [2, 10]], ['Ethics', '#5d6b7a', [2, 14, 1], [3, 10]], ['Networks lab', '#3b6fb6', [3, 13, 2], [3, 8]], ['Mobile lab', '#c98a1b', [4, 11, 2], [2, 8]],
  ]
  const col = d => X + CW * (rtl ? 4 - d : d) // the week starts on the right in Arabic
  let base
  return (c, w, h, time) => {
    base ??= layer(w, h, b => {
      b.fillStyle = '#fff8f1'; b.fillRect(0, 0, w, h); b.fillStyle = '#e8621f'; b.fillRect(0, 0, w, 128)
      const ix = rtl ? w - 108 : 34; panel(b, ix, 28, 74, 74, 14, '#fff'); b.fillStyle = '#e8621f'; b.fillRect(ix, 50, 74, 7) // calendar icon
      for (let i = 0; i < 6; i++) b.fillRect(ix + 13 + i % 3 * 18, 66 + (i / 3 | 0) * 16, 11, 9)
      text(b, 'جدول', rtl ? w - 128 : 128, 88, 68, '#fff', { weight: 700, align: rtl ? 'right' : 'left' })
      days.forEach((d, i) => text(b, t(d), col(i) + CW / 2, 182, 28, '#4a3a2e', { weight: 600 }))
      b.strokeStyle = '#ecdccb'; b.lineWidth = 2
      for (let r = 0; r <= 8; r++) { b.beginPath(); b.moveTo(X, Y + r * RH); b.lineTo(X + CW * 5, Y + r * RH); b.stroke(); if (r < 8) text(b, `${8 + r}:00`, rtl ? X + CW * 5 + 10 : X - 14, Y + r * RH + 30, 24, '#7a6858', { align: rtl ? 'left' : 'right' }) }
      for (let i = 0; i <= 5; i++) { b.beginPath(); b.moveTo(X + CW * i, Y); b.lineTo(X + CW * i, h); b.stroke() }
    })
    c.drawImage(base, 0, 0)
    const p = time % 9, k = p < 6.5 ? ease((p - 2.2) / 1.1) : 1 - ease((p - 7.8) / 1.1), fixed = k > 0.5
    const px = rtl ? 34 : w - 520; panel(c, px, 34, 486, 62, 31, fixed ? '#1f7f5c' : '#7b1f16'); text(c, t(fixed ? 'Clashes and long breaks fixed' : 'By hand: clashes and long breaks'), px + 243, 75, 28, '#fff', { weight: 600, max: 450 })
    for (const [name, color, [d, s, n], [d2, s2]] of blocks) {
      const x = col(d) + (col(d2) - col(d)) * k + 5, y = Y + RH * (s + (s2 - s) * k - 8) + 4, clash = k < 0.05 && d === 1
      c.globalAlpha = clash ? 0.86 : 1; panel(c, x, y, CW - 10, RH * n - 8, 12, color, clash ? '#e01b0c' : null); c.globalAlpha = 1
      text(c, t(name), rtl ? x + CW - 24 : x + 14, y + 36, 25, '#fff', { weight: 600, align: rtl ? 'right' : 'left', max: CW - 34 })
    }
    if (k < 0.05) { panel(c, col(1) + 40, Y + RH * 2 + 14, CW - 80, 40, 20, '#e01b0c'); text(c, t('Clash'), col(1) + CW / 2, Y + RH * 2 + 43, 25, '#fff', { weight: 700 }) }
  }
}

// JNBK's pattern: the mark tilted, then the same mark turned upside down, drifting diagonally
export function jnbk({ logo }) {
  const TW = 156, TH = 192, lw = 118, lh = lw * logo.height / logo.width, tilt = -36 * Math.PI / 180
  let fill
  return (c, w, h, t) => {
    fill ??= c.createPattern(layer(TW, TH, b => {
      b.imageSmoothingQuality = 'high'; b.fillStyle = '#f6efe2'; b.fillRect(0, 0, TW, TH)
      for (const [x, y, a] of [[TW / 2 - 14.5, TH / 2 - 34.5, tilt], [TW / 2 + 14.5, TH / 2 + 34.5, tilt + Math.PI]]) for (const ox of [-TW, 0, TW]) for (const oy of [-TH, 0, TH]) {
        b.save(); b.translate(x + ox, y + oy); b.rotate(a); b.drawImage(logo, -lw / 2, -lh / 2, lw, lh); b.restore()
      }
    }), 'repeat')
    const loop = 10, k = t / loop % 1; c.save(); c.translate(-TW * k, -TH * k); c.fillStyle = fill; c.fillRect(0, 0, w + TW, h + TH); c.restore()
  }
}

// the homelab screen: what a personal investment tracker shows. Swap the figures here for real ones.
export function tracker(c, w, h, t, rtl) {
  const side = rtl ? 'right' : 'left', far = rtl ? 'left' : 'right', X = (x, width = 0) => rtl ? w - x - width : x
  c.fillStyle = '#0f1720'; c.fillRect(0, 0, w, h)
  text(c, t('Investment tracker'), X(36), 66, 40, '#f2f6f4', { weight: 700, align: side, dir: rtl ? 'rtl' : 'ltr' })
  ;[['Total value', `7,000 ${t('SAR')}`], ['Return', '+8.4%'], ['Income', `150 ${t('SAR')}`]].forEach(([a, b], i) => {
    const x = 36 + i * 322; panel(c, X(x, 308), 104, 308, 112, 16, '#18232f')
    text(c, t(a), X(x + 20), 144, 25, '#a9b8c4', { align: side }); text(c, b, X(x + 20), 194, 39, i === 1 ? '#5fd6a0' : '#f2f6f4', { weight: 700, align: side, dir: rtl ? 'rtl' : 'ltr' })
  })
  panel(c, X(36, 556), 236, 556, 330, 16, '#18232f')
  const line = (ys, color, width) => { c.beginPath(); ys.forEach((y, i) => c.lineTo(66 + (rtl ? w - 628 : 0) + i * 45, 520 - y * 2)); c.strokeStyle = color; c.lineWidth = width; c.lineJoin = 'round'; c.stroke() }
  line([10, 16, 13, 24, 30, 27, 38, 42, 40, 52, 58, 62], '#7d8d9a', 4); line([10, 20, 18, 34, 42, 38, 55, 64, 60, 78, 90, 98], '#5fd6a0', 7)
  ;[['Portfolio', '#5fd6a0'], ['Market', '#9fb0bd']].forEach(([a, color], i) => { panel(c, X(62 + i * 180, 18), 262, 18, 18, 9, color); text(c, t(a), X(90 + i * 180), 280, 25, '#d5dee4', { align: side }) })
  panel(c, X(608, 380), 236, 380, 330, 16, '#18232f')
  ;[['Saudi shares', 40, '#5fd6a0'], ['Global funds', 25, '#6fa8ff'], ['Sukuk', 20, '#c79bf2'], ['Cash', 10, '#9fb0bd'], ['Gold', 5, '#ffce5c']].forEach(([a, n, color], i) => {
    const y = 278 + i * 60; text(c, t(a), X(630), y, 25, '#d5dee4', { align: side }); text(c, n + '%', X(966), y, 25, '#d5dee4', { align: far, weight: 600 })
    panel(c, X(630, 336), y + 11, 336, 12, 6, '#243240'); panel(c, X(630, 336 * n / 40), y + 11, 336 * n / 40, 12, 6, color)
  })
}

// the second homelab screen: which local models are up, and how the training run is going
export function models(c, w, h, t, rtl) {
  const side = rtl ? 'right' : 'left', far = rtl ? 'left' : 'right', dir = rtl ? 'rtl' : 'ltr', X = (x, width = 0) => rtl ? w - x - width : x
  c.fillStyle = '#15121f'; c.fillRect(0, 0, w, h)
  text(c, t('Local models'), X(36), 66, 40, '#f4f1fb', { weight: 700, align: side, dir })
  ;[['Assistant', 'Running', '#5fd6a0'], ['Coding', 'Running', '#5fd6a0'], ['Daily tasks', 'Training', '#ffce5c']].forEach(([a, state, color], i) => {
    const y = 104 + i * 78; panel(c, X(36, 952), y, 952, 64, 16, '#221d31'); panel(c, X(60, 16), y + 24, 16, 16, 8, color)
    text(c, t(a), X(96), y + 43, 31, '#f4f1fb', { align: side, dir, weight: 600 }); text(c, t(state), X(964), y + 43, 28, color, { align: far, dir })
  })
  panel(c, X(36, 952), 346, 952, 222, 16, '#221d31')
  text(c, t('Training on daily tasks'), X(60), 388, 27, '#d6cfe6', { align: side, dir }); text(c, t('Error, going down'), X(964), 388, 25, '#a99fc0', { align: far, dir })
  c.beginPath(); for (let i = 0; i <= 90; i++) c.lineTo(64 + i * 9.9, 410 + 104 * (1 - Math.exp(-i / 24)) + Math.sin(i * 2.3) * Math.sin(i * 0.9) * 9 * Math.exp(-i / 60))
  c.strokeStyle = '#b79bff'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke()
  panel(c, 60, 540, 904, 12, 6, '#372f4d'); panel(c, X(60, 580), 540, 580, 12, 6, '#ffce5c')
}
