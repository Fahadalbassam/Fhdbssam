// The light through a wooden screen writes a word on the wall, and the slats turn to keep it there
// while the sun moves. The room was rendered in Blender, one light at a time. This mixes those
// lights, draws every slat, and works out where each ray lands, so any hour is possible.

import data from "./room.js";

const rad = Math.PI / 180;
const WALL = { x: [0.22, 2.4], z: [0.955, 2.045] };   // the part of the wall the word pictures cover, 2:1
const LIGHTS = ["fill", "window", "word", "sun", "mask"];

const vertex = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

// how far each slat is turned: 0 shut, 1 in line with the sun
const slats = (s) => `#version 300 es
precision highp float;
uniform sampler2D wordA, wordB;
uniform vec4 sun;     // tan of the angle to the wall, drop per metre from the screen, slope, night
uniform float turn;   // 0 first word, 1 second word, between them a wave runs along the screen
out vec4 o;
float read(sampler2D t, vec2 w){
  vec2 q = (w - vec2(${WALL.x[0]}, ${WALL.z[0]})) / vec2(${WALL.x[1] - WALL.x[0]}, ${WALL.z[1] - WALL.z[0]});
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 0.;
  return smoothstep(.34, .62, textureLod(t, vec2(q.x, 1. - q.y), 3.1).r);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
void main(){
  vec2 cell = floor(gl_FragCoord.xy);
  float d = ${s.near} + (cell.x + .5) * ${s.cell}, z = ${s.bottom} + (cell.y + .5) * ${s.cell};
  vec2 w = vec2(d / sun.x, z - d * sun.y);
  float at = cell.x / ${s.columns}. * .62 + hash(cell) * .1;
  float k = smoothstep(at, at + .26, turn);
  float a = read(wordA, w) * (1. - smoothstep(0., .5, k)), b = read(wordB, w) * smoothstep(.5, 1., k);
  o = vec4(max(a, b));
}`;

const room = (s, r) => `#version 300 es
precision highp float;
uniform sampler2D fill, window_, word, direct, mask, wordA, wordB, open;
uniform vec2 size;
uniform vec4 view;          // the part of the picture shown: left, bottom, width, height, 0 to 1
uniform vec3 eye, right, up, ahead;
uniform vec2 half_;
uniform vec4 sun;
uniform float turn, lit;
uniform vec3 beam, ambient, sky, outside;
out vec4 colour;

const float C = ${s.cell}, NEAR = ${s.near}, LOW = ${s.bottom.toFixed(3)};
const ivec2 N = ivec2(${s.columns}, ${s.rows});
const float LONG = .0176, THIN = .0012, BAR = .0022, DEEP = .004, SHUT = 1.08;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float slat(ivec2 c){ return c.x < 0 || c.y < 0 || c.x >= N.x || c.y >= N.y ? 0. : texelFetch(open, c, 0).r; }
vec2 cells(float y, float z){ return vec2((-y - NEAR) / C, (z - LOW) / C); }

// how much sun reaches a point in the room. soft is the width of the blur, in metres on the screen
float ray(vec3 p, float soft){
  vec2 q = cells(p.y - p.x * sun.x, p.z + p.x * sun.z);
  if (q.x < 0. || q.y < 0. || q.x > float(N.x) || q.y > float(N.y)) return 0.;
  ivec2 c = ivec2(floor(q));
  float own = slat(c);
  if (own < .01) return 0.;
  float edge = min(fract(q.x), 1. - fract(q.x)) * C, block = BAR + DEEP * sun.x;
  float l = smoothstep(block - soft, block + soft, edge);
  float four = abs(mod(q.y + 2., 4.) - 2.) * C;
  l *= smoothstep(-soft, soft, four - .003);
  for (int n = -1; n <= 1; n++){
    float o = slat(c + ivec2(0, n)), a = mix(SHUT, -atan(sun.z), o);
    float half_ = LONG * abs(sin(a) + sun.z * cos(a)) + THIN;
    l *= smoothstep(half_ - soft, half_ + soft, abs(q.y - float(c.y + n) - .5) * C);
  }
  return l * smoothstep(.02, .3, own);
}

float letters(sampler2D t, vec2 w, float lod){
  vec2 q = (w - vec2(${WALL.x[0]}, ${WALL.z[0]})) / vec2(${WALL.x[1] - WALL.x[0]}, ${WALL.z[1] - WALL.z[0]});
  return textureLod(t, vec2(q.x, 1. - q.y), lod).r;
}

vec3 grille(vec3 d, vec3 light){
  float s = d.z / d.x, q = d.y / d.x, Y = eye.y - eye.x * q, Z = eye.z - eye.x * s;
  vec2 g = cells(Y, Z);
  ivec2 c = ivec2(floor(g));
  float best = -1., along = 0., o = 0.; vec2 id = vec2(0.);
  for (int n = -1; n <= 1; n++){
    ivec2 k = c + ivec2(0, n);
    float z = LOW + (float(k.y) + .5) * C, r = 9., x = 0., w = 0.;
    for (int again = 0; again < 2; again++){
      w = slat(k);
      float a = mix(SHUT, -atan(sun.z), w);
      r = (Z - z) / (sin(a) - s * cos(a)); x = r * cos(a);
      if (abs(r) > LONG * 1.6) break;
      k.x = int(floor((-(Y + q * x) - NEAR) / C));
    }
    if (abs(r) < LONG && x > best){ best = x; along = r / LONG; o = w; id = vec2(k); }
  }
  // the upright bars and every fourth crossbar
  float y1 = -(Y + q * DEEP) - NEAR, y2 = -(Y - q * DEEP) - NEAR, e = floor((y1 + y2) * .5 / C + .5) * C;
  bool bar = min(y1, y2) < e + BAR && max(y1, y2) > e - BAR;
  bool front = abs(y1 - e) < BAR;
  float z4 = floor((Z - LOW) / C / 4. + .5) * 4. * C + LOW;
  if (abs(Z + s * DEEP - z4) < .0024){ bar = true; front = true; id = vec2(0., z4); }
  float grain = noise(vec2((-Y) * 55. + id.y * 7.3, along * 5. + id.y * 13.)) * .5 + noise(vec2((-Y) * 14. + id.y * 3., along * 11. + id.y)) * .5;
  vec3 wood = mix(vec3(.060, .026, .013), vec3(.21, .098, .048), grain) * (.82 + .36 * hash(id));
  if (bar && best < DEEP) return (front ? vec3(.115, .052, .026) : vec3(.07, .031, .016)) * light * (front ? 1. : .7) + (front ? 0. : 1.) * outside * wood * .10;
  if (best > -.9){
    // light from outside slips between the shut slats and catches the lower edge of each one
    float slip = smoothstep(.15, -1., along);
    vec3 warm = outside * wood * mix(.02 + .55 * slip * slip * slip, .8, o);
    return wood * light * (.75 + .5 * smoothstep(-1., 1., along)) + warm;
  }
  return outside * (.85 + .3 * noise(g * .11)) + sky;
}

vec3 film(vec3 x){ x = max(vec3(0.), x); return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }

void main(){
  vec2 frag = gl_FragCoord.xy / size, uv = view.xy + frag * view.zw;
  vec2 px = view.zw / size;
  vec2 tex = vec2(uv.x, 1. - uv.y);
  vec3 d = ahead + right * (uv.x * 2. - 1.) * half_.x + up * (uv.y * 2. - 1.) * half_.y;
  vec4 F = texture(fill, tex);
  vec3 f = F.rgb * F.rgb, w = texture(window_, tex).rgb, b = texture(word, tex).rgb;
  w *= w; b *= b;
  float seen = texture(mask, tex).r;     // where the screen shows
  vec3 col = f * ambient + w * (sky * .55 + outside * .05) + b * beam * lit * 1.5;

  float tBack = -eye.y / d.y;
  vec3 wall = eye + d * tBack;
  bool back = wall.x > 0. && wall.z > .5;
  if (back){
    float soft = max(.0042, .75 * px.x * half_.x * 2. * tBack * sun.x);
    vec2 at = wall.xz;
    float full = texture(direct, tex).r; full = full * full * ${r.passes.sun.toFixed(1)};
    float l = 0.;
    if (at.x > ${WALL.x[0]} && at.x < ${WALL.x[1]} && at.y > ${WALL.z[0]} && at.y < ${WALL.z[1]}){
      l = ray(wall, soft);
      float k = smoothstep(.3, .7, turn);
      float halo = mix(letters(wordA, at, 4.6), letters(wordB, at, 4.6), k) * .035 + mix(letters(wordA, at, 6.), letters(wordB, at, 6.), k) * .10;
      col += halo * beam * vec3(1., .72, .5) * .42;
    }
    col += full * vec3(1., .87, .74) * beam * l;
  }
  if (seen > .004){
    vec3 g = vec3(0.);
    vec3 inside = (ambient * .62 + sky * .25 + beam * lit * .035);
    inside = vec3(dot(inside, vec3(.333))) * vec3(1.05, 1., .95);
    for (int i = 0; i < 4; i++){
      vec2 j = (vec2(float(i & 1), float(i >> 1)) - .5) * .5 + vec2(float(i >> 1) - .5, .5 - float(i & 1)) * .25;
      vec2 u = uv + j * px;
      g += grille(ahead + right * (u.x * 2. - 1.) * half_.x + up * (u.y * 2. - 1.) * half_.y, inside);
    }
    g *= .25;
    float t = -eye.x / d.x; vec3 h = eye + d * t; vec2 q = cells(h.y, h.z);
    float rim = min(min(q.x, q.y), min(float(N.x) - q.x, float(N.y) - q.y));
    g *= .45 + .55 * smoothstep(0., 3.5, rim);
    // the bright gaps flare a little
    g += outside * textureLod(open, q / vec2(N), 2.5).r * .10;
    col = mix(col, g, seen);
  }
  // the beams, faintly, in the air between the screen and the wall
  float end = d.x < 0. ? min(tBack, -eye.x / d.x) : tBack, start = max(0., end - 3.2);
  float air = 0., shift = hash(gl_FragCoord.xy + .5);
  for (int i = 0; i < 12; i++){
    vec3 p = eye + d * mix(start, end, (float(i) + shift) / 12.);
    vec2 q = cells(p.y - p.x * sun.x, p.z + p.x * sun.z) / vec2(N);
    if (p.x > 0. && q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.) air += textureLod(open, q, 1.).r;
  }
  col += beam * vec3(1., .8, .62) * air / 12. * .045;

  vec2 v = frag - .5;
  col *= 1. - dot(v, v) * .35;
  col = film(col * 1.05);
  col = pow(col, vec3(1. / 2.2));
  col += (hash(gl_FragCoord.xy * 1.37 + 3.) - .5) * .016;
  colour = vec4(col, 1.);
}`;

const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

// what the light is like at an hour. day = [sunrise, sunset]
function lightAt(hour, [rise, set]) {
  const u = clamp((hour - rise) / (set - rise)), high = Math.sin(Math.PI * u);
  const az = mix(39, 53, u) * rad, el = mix(8, 19, high) * rad;
  const day = step(rise - 0.7, rise + 0.9, hour) * (1 - step(set - 0.9, set + 0.6, hour));
  const sunny = step(rise - 0.1, rise + 0.8, hour) * (1 - step(set - 0.8, set + 0.15, hour));
  const low = 1 - step(0, 0.55, high);
  const gold = low * day;
  const sunColour = blend([1, 0.8, 0.58], [1, 0.52, 0.24], low), lamp = [1, 0.66, 0.34];
  const power = mix(0.62, mix(2.3, 2.0, low), sunny);
  const beam = blend(lamp, sunColour, sunny).map((c) => c * power);
  return {
    sun: [Math.tan(az), Math.tan(el) / Math.sin(az), Math.tan(el) / Math.cos(az), 0],
    beam,
    ambient: blend(blend([0.011, 0.016, 0.03], [0.105, 0.097, 0.092], day), [0.066, 0.044, 0.036], gold),
    sky: blend(blend([0.012, 0.022, 0.05], [0.25, 0.265, 0.285], day), [0.15, 0.088, 0.06], gold),
    outside: blend(lamp.map((c) => c * 0.75), sunColour.map((c) => c * 2.3), Math.max(sunny, day * 0.5)),
  };
}

async function picture(url) {
  const image = new Image();
  image.src = url; await image.decode();
  return image;
}

// The word as light: white letters on black, fitted into the same part of the wall
function letter(text, family) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#fff"; g.direction = /[\u0600-\u06ff]/.test(text) ? "rtl" : "ltr"; g.textAlign = "center";
  g.font = `680 200px ${family}`;
  let m = g.measureText(text);
  const k = Math.min(650 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), 290 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  g.font = `680 ${200 * k}px ${family}`; m = g.measureText(text);
  g.fillText(text, 512 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return c;
}

export async function sunlight(root, { family = "Alexandria", base = "img/", day = [6, 18] } = {}) {
  const canvas = root.querySelector("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) { root.dataset.plain = ""; return null; }
  await document.fonts.load(`680 100px ${family}`, "مفتوح OPEN");
  const build = (fragment) => {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    const at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name); }
    return { p, at };
  };
  const first = build(slats(data.screen)), second = build(room(data.screen, data));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (source, mips) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, data.screen.columns, data.screen.rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const open = texture(null, true), frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, open, 0);
  const words = new Map(), wordOf = (text) => { if (!words.has(text)) words.set(text, texture(letter(text, family), true)); return words.get(text); };
  const views = {};
  const load = async (name) => {
    if (views[name]) return views[name];
    const pictures = await Promise.all(LIGHTS.map((l) => picture(`${base}${name}-${l}.webp`)));
    const v = data.views[name], sub = (a, b) => a.map((x, i) => x - b[i]), unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ahead = unit(sub(v.look, v.eye)), right = unit(cross(ahead, [0, 0, 1])), up = cross(right, ahead), wide = 18 / v.lens;
    return (views[name] = { textures: pictures.map((p) => texture(p, true)), ahead, right, up, eye: v.eye, half: [wide, (wide * v.size[1]) / v.size[0]], ratio: v.size[0] / v.size[1], focus: v.focus });
  };

  let hour = 12, from = "", to = "", turn = 1, light = null, now = null, asked = false, wait = null;
  const draw = () => {
    asked = false;
    if (!now || !to) return;
    const cap = Math.min(devicePixelRatio || 1, 2), room_ = canvas.clientWidth * canvas.clientHeight, k = Math.min(cap, Math.sqrt(5.2e6 / room_));
    const w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    light = lightAt(hour, day);
    const a = wordOf(from || to), b = wordOf(to);
    const put = (unit_, t, name, at) => { gl.activeTexture(gl.TEXTURE0 + unit_); gl.bindTexture(gl.TEXTURE_2D, t); if (at[name] !== undefined) gl.uniform1i(at[name], unit_); };
    gl.useProgram(first.p);
    put(5, a, "wordA", first.at); put(6, b, "wordB", first.at);
    gl.uniform4fv(first.at.sun, light.sun); gl.uniform1f(first.at.turn, turn);
    gl.activeTexture(gl.TEXTURE0 + 7); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, data.screen.columns, data.screen.rows); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
    gl.useProgram(second.p);
    now.textures.forEach((t, i) => put(i, t, ["fill", "window_", "word", "direct", "mask"][i], second.at));
    put(5, a, "wordA", second.at); put(6, b, "wordB", second.at); put(7, open, "open", second.at); gl.generateMipmap(gl.TEXTURE_2D);
    // fill the screen, keeping the word in view
    const ratio = w / h, wide = Math.min(1, ratio / now.ratio), tall = Math.min(1, now.ratio / ratio), [fx, fy] = now.focus;
    const at = second.at;
    gl.uniform4f(at.view, (1 - wide) * fx, (1 - tall) * fy, wide, tall);
    gl.uniform2f(at.size, w, h);
    gl.uniform3fv(at.eye, now.eye); gl.uniform3fv(at.right, now.right); gl.uniform3fv(at.up, now.up); gl.uniform3fv(at.ahead, now.ahead); gl.uniform2fv(at.half_, now.half);
    gl.uniform4fv(at.sun, light.sun); gl.uniform1f(at.turn, turn);
    gl.uniform1f(at.lit, Math.abs(turn - 0.5) * 2 * 0.7 + 0.3);
    for (const n of ["beam", "ambient", "sky", "outside"]) gl.uniform3fv(at[n], light[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    root.dataset.ready = "";
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };
  const fit = async () => {
    const name = canvas.clientWidth / canvas.clientHeight < 0.8 ? "tall" : "wide";
    wait = load(name); const got = await wait;
    if (canvas.clientWidth / canvas.clientHeight < 0.8 === (name === "tall")) { now = got; ask(); }
  };
  new ResizeObserver(fit).observe(canvas);
  await fit();
  canvas.addEventListener("webglcontextlost", () => { root.dataset.plain = ""; });
  return {
    /** Show an hour (24 and over is after midnight) and a word. turn runs from the old word (0) to the new one (1). */
    show(h, word, old = word, t = 1) { hour = h; to = word; from = old; turn = t; ask(); },
    /** Where the lit word is on the page, in CSS pixels */
    where() {
      const box = canvas.getBoundingClientRect(), ratio = box.width / box.height, wide = Math.min(1, ratio / now.ratio), tall = Math.min(1, now.ratio / ratio);
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], xs = [], ys = [];
      for (const x of data.word.x) for (const z of data.word.z) {
        const p = [x - now.eye[0], -now.eye[1], z - now.eye[2]], d = dot(p, now.ahead);
        xs.push((((dot(p, now.right) / d / now.half[0] + 1) / 2 - (1 - wide) * now.focus[0]) / wide) * box.width);
        ys.push((1 - ((dot(p, now.up) / d / now.half[1] + 1) / 2 - (1 - tall) * now.focus[1]) / tall) * box.height);
      }
      return { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
    },
    draw, day, get hour() { return hour; },
  };
}
