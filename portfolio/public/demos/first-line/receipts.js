// Loose receipts settle into the ledger as the visitor scrolls.
// The paper is real geometry, so it stays sharp at any size. Its light and shadows were worked out in Blender
// (source/paper.py) for 11 shapes from loose to flat, and are blended here. Scroll alone moves it, so it can go backwards.
{
  const film = document.querySelector("[data-film]"), root = document.documentElement;
  const canvas = film.querySelector("canvas"), stage = film.querySelector(".stage"), sheet = film.querySelector(".sheet");
  const rows = [...film.querySelectorAll("[data-row]")], slots = [...film.querySelectorAll(".slot")], hello = film.querySelector(".hello");
  const base = document.body.dataset.base, still = matchMedia("(prefers-reduced-motion: reduce), (max-height: 519px), (max-width: 299px)"); // too short or too narrow for the ledger
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });

  // Where each receipt lies at first: across and down the desk from 0 to 1, for a wide and a narrow screen.
  // "Across" starts at the side where reading starts, so Arabic mirrors.
  const WIDE = [[0.60, 0.33], [0.785, 0.24], [0.735, 0.70], [0.94, 0.55], [0.555, 0.87]];
  // On a narrow screen "down" is measured from the end of the text to the bottom edge, so paper never covers words.
  const TALL = [[0.23, 0.50], [0.63, 0.46], [0.46, 0.98], [0.93, 0.78], [0.08, 1.06]];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const START = 0.30, GAP = 0.105, FLIGHT = 0.24;

  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = base + src; });

  const program = (vertex, fragment) => {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${source}`);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name); }
    return { p, at };
  };
  const PAPER = [`
    in vec3 a, b; in vec2 uv; uniform vec2 screen, middle; uniform float size, blend; out vec2 v;
    void main() {
      vec3 q = mix(a, b, blend);
      vec2 s = middle + vec2(q.x, -q.y) * size * (1.0 + q.z * 0.10);        // nearer paper looks a little larger
      gl_Position = vec4(s / screen * vec2(2, -2) + vec2(-1, 1), -q.z * 0.3, 1);
      v = uv;
    }`, `
    in vec2 v; uniform sampler2D print, light; uniform float row, key, blend, top, keys, count, length_, flat_, sheet; uniform vec2 cell; out vec4 o;
    float lit(float k) { vec2 c = clamp(v, 1.0 / cell, 1.0 - 1.0 / cell); return texture(light, vec2((k + c.x) / keys, (row + c.y) / count)).r * top; }
    void main() {
      vec4 t = texture(print, v);
      float l = mix(lit(key), lit(key + 1.0), blend);
      vec2 e = min(v, 1.0 - v) * vec2(1.0, length_);                         // cut edges catch a little less light
      float edge = 1.0 - 0.10 * exp(-min(e.x, e.y) * 130.0);
      vec3 paper = gl_FrontFacing ? t.rgb : vec3(0.95);
      vec3 tone = mix(mix(vec3(0.86, 0.95, 0.93), vec3(0.95, 0.96, 0.97), sheet), vec3(1.0, 0.985, 0.955), smoothstep(0.45, 1.05, l)); // green bounce in shade, warm in the sun
      l = l < 0.8 ? l : 0.8 + 0.19 * (1.0 - exp(-(l - 0.8) / 0.19 * 0.9));   // bright paper keeps its shape instead of going flat white
      vec3 c = paper * mix(tone, vec3(1), flat_) * l * edge * (1.0 + 0.14 * flat_);
      o = vec4(min(c, 1.0) * t.a, t.a);
    }`];
  const SHADE = [`
    in vec2 uv; uniform vec2 screen, middle; uniform float size; out vec2 v;
    void main() { vec2 s = middle + (uv - 0.5) * size; gl_Position = vec4(s / screen * vec2(2, -2) + vec2(-1, 1), 0, 1); v = uv; }`, `
    in vec2 v; uniform sampler2D shade; uniform float row, key, blend, keys, count, depth; uniform vec2 cell; out vec4 o;
    float at(float k) { vec2 c = clamp(v, 1.0 / cell, 1.0 - 1.0 / cell); return texture(shade, vec2((k + c.x) / keys, (row + c.y) / count)).r; }
    void main() {
      float s = mix(at(key), at(key + 1.0), blend) * depth;
      s += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0 * step(0.01, s);
      o = vec4(vec3(0.0, 0.05, 0.03) * s, s);
    }`];

  let meta, paper, shade, prints, light, shadow, grids, quad, words = 0, p = 0, drawn = "", running = false, moving = false, loaded = false, bar = 0, place = null, seen = "";

  const texture = (image, mip) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) {
      gl.generateMipmap(gl.TEXTURE_2D);
      const more = gl.getExtension("EXT_texture_filter_anisotropic");
      if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    return t;
  };

  function prepare(images) {
    paper = program(...PAPER); shade = program(...SHADE);
    light = texture(images[0]); shadow = texture(images[1]); prints = images.slice(2).map((i) => texture(i, true));
    const bytes = Uint8Array.from(atob(meta.points), (c) => c.charCodeAt(0));
    const points = Float32Array.from(new Int16Array(bytes.buffer), (n) => n / 32767 * meta.scale);
    const { across, along, keys } = meta, one = across * along;
    const uv = new Float32Array(one * 2), index = [];
    for (let r = 0; r < along; r++) for (let c = 0; c < across; c++) {
      uv.set([c / (across - 1), r / (along - 1)], (r * across + c) * 2);
      if (r && c) { const i = r * across + c; index.push(i, i - across, i - 1, i - 1, i - across, i - across - 1); }
    }
    const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const points_ = buffer(gl.ARRAY_BUFFER, points), uv_ = buffer(gl.ARRAY_BUFFER, uv);
    grids = prints.map((_, n) => Array.from({ length: keys - 1 }, (_, k) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, points_);
      ["a", "b"].forEach((name, j) => {
        const at = gl.getAttribLocation(paper.p, name);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 3, gl.FLOAT, false, 0, (n * keys + k + j) * one * 12);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, uv_);
      const at = gl.getAttribLocation(paper.p, "uv");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      return vao;
    }));
    const faces = new Uint16Array(index);
    for (const g of grids.flat()) { gl.bindVertexArray(g); buffer(gl.ELEMENT_ARRAY_BUFFER, faces); }
    grids.count = faces.length;
    quad = gl.createVertexArray();
    gl.bindVertexArray(quad);
    buffer(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
    const at = gl.getAttribLocation(shade.p, "uv");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  // Moves the page parts, then paints the paper once its pictures have arrived
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    const rtl = root.dir === "rtl", rise = moving ? smooth((p - 0.06) / 0.30) : 0;
    const now = [loaded, w, h, dpr, p.toFixed(5), rtl, moving].join();
    if (now === drawn || !w) return;
    drawn = now;
    const last = hello.lastElementChild;
    words = last.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    if (moving) {
      sheet.style.transform = `translateY(${((1 - rise) * 102).toFixed(3)}%)`;
      hello.style.opacity = 1 - smooth((p - 0.05) / 0.14);
      hello.inert = p > 0.2;
      rows.forEach((row, i) => row.classList.toggle("in", p > START + Math.min(i, 4) * GAP + FLIGHT * (i > 4 ? 1.02 : 0.74)));
    }
    if (!loaded) return;
    const wide = w > 760 && w > h, spots = wide ? WIDE : TALL;
    const from = wide ? 0 : Math.min(words, h * 0.72);
    const big = wide ? clamp(w * 0.178, 150, Math.min(290, h * 0.36)) : clamp((h - from) * 0.36, 90, w * 0.42);
    const box = sheet.getBoundingClientRect();
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, light);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shadow);
    prints.forEach((print, i) => {
      const k = moving ? clamp((p - START - i * GAP) / FLIGHT) : 0, go = smooth(k);
      let [x, y] = spots[i];
      x = (rtl ? 1 - x : x) * w; y = from + y * (h - from);
      let size = big;
      if (moving) {
        const slot = slots[i].getBoundingClientRect(), small = slots[i].firstElementChild.offsetWidth;
        const tx = rtl ? slot.right - box.left - small / 2 : slot.left - box.left + small / 2;
        const ty = slot.top - box.top + 1 + small * meta.lengths[i] / 2;
        x += (tx - x) * go; y += (ty - y) * go - Math.sin(Math.PI * go) * h * 0.05; size += (small - size) * go;
      }
      const f = k * (meta.keys - 1), key = Math.min(Math.floor(f), meta.keys - 2), blend = f - key;
      const both = (s) => {
        gl.useProgram(s.p);
        gl.uniform2f(s.at.screen, w, h); gl.uniform2f(s.at.middle, x, y);
        gl.uniform1f(s.at.row, i); gl.uniform1f(s.at.key, key); gl.uniform1f(s.at.blend, blend);
        gl.uniform1f(s.at.keys, meta.keys); gl.uniform1f(s.at.count, prints.length);
      };
      gl.disable(gl.DEPTH_TEST);
      both(shade);
      gl.uniform1f(shade.at.size, size * meta.span); gl.uniform1i(shade.at.shade, 2);
      gl.uniform2f(shade.at.cell, meta.shadow, meta.shadow); gl.uniform1f(shade.at.depth, 0.92 - 0.52 * rise);
      gl.bindVertexArray(quad);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      both(paper);
      gl.uniform1f(paper.at.size, size); gl.uniform1f(paper.at.top, meta.top); gl.uniform1f(paper.at.length_, meta.lengths[i]); gl.uniform1f(paper.at.flat_, go * 0.45); gl.uniform1f(paper.at.sheet, rise);
      gl.uniform2f(paper.at.cell, meta.light[0], meta.light[1]);
      gl.uniform1i(paper.at.print, 0); gl.uniform1i(paper.at.light, 1);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, print);
      gl.bindVertexArray(grids[i][key]);
      gl.drawElements(gl.TRIANGLES, grids.count, gl.UNSIGNED_SHORT, 0);
    });
  }

  const target = () => { const r = film.getBoundingClientRect(); return clamp((bar - r.top) / (r.height - stage.offsetHeight)); };
  const screen = () => `${innerWidth} ${innerHeight}`;
  // Remember which section is being read, so that switching the tall opening on or off never moves the visitor
  const note = () => {
    if (seen !== screen()) return;
    const el = [...document.querySelectorAll("main > section, footer")].find((s) => s.getBoundingClientRect().bottom > innerHeight * 0.4);
    place = el && el !== film ? { el, top: el.getBoundingClientRect().top } : null;
  };
  const back = () => { if (place) scrollBy({ top: place.el.getBoundingClientRect().top - place.top, behavior: "instant" }); seen = screen(); };
  function step() {
    const to = moving ? target() : 0, gap = to - p;
    p = Math.abs(gap) < 0.0004 ? to : p + gap * 0.2;
    draw();
    if (p !== to) requestAnimationFrame(step); else running = false;
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(step); } };

  function mode(on = !still.matches) {
    moving = on;
    root.classList.toggle("moves", moving);
    bar = parseFloat(getComputedStyle(root).getPropertyValue("--bar"));
    if (!moving) { sheet.style.transform = ""; hello.style.opacity = ""; hello.inert = false; }
    back();
    p = moving ? target() : 0;
    drawn = "";
    wake();
  }

  async function start() {
    addEventListener("scroll", () => { note(); wake(); }, { passive: true });
    const resized = new ResizeObserver(() => mode());
    resized.observe(stage);
    still.addEventListener("change", () => mode());
    const [info, ...images] = await Promise.all([fetch(`${base}img/paper.json`).then((r) => r.json()), load("img/light.webp"), load("img/shadow.webp"), ...slots.map((_, i) => load(`img/receipt-${i + 1}.webp`))]);
    meta = info;
    const ready = () => { prepare(images); loaded = true; drawn = ""; root.classList.add("ready"); wake(); };
    ready();
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); loaded = false; root.classList.remove("ready"); });
    canvas.addEventListener("webglcontextrestored", ready);
    window.receipts = { jump: (to) => { p = to; drawn = ""; draw(); } }; // for check/stages.mjs
  }
  // Without the pictures the rows still fill in, and the plain receipts in the table take the place of the moving ones.
  if (gl) { mode(); start().catch((e) => console.error(e)); }
}
