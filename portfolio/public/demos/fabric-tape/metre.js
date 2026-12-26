// The Arabic word for metre, made of a tape measure. Pull its end and the word stretches.
// One blank tape was rendered in Blender. This draws it on the graphics card, lengthens the
// joining line between two letters, and prints the numbers on it, so any length is possible.

const BASE = 1000;            // the rendered tape is one metre long, in millimetres
const TEX = { left: -640, right: 140, bottom: -112, top: 148 };
const CUT = { right: -225, left: -375 };   // the straight part between these two is what grows
const TIP = { x: -586, y: -66 };           // the brass end of the tape
const WORD = { right: 84, middle: -5 };
const PIECES = ["tape.webp", "along.png", "cloth.webp", "folds.webp", "digits.webp"];

const vertex = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D tape, along, cloth, folds, digits;
uniform vec2 size;      // canvas, in pixels
uniform vec2 eye;       // the millimetre at the middle of the screen
uniform float scale;    // pixels per millimetre
uniform float extra;    // millimetres added to the joining line
uniform float sway;     // how far the line is off centre, in millimetres
out vec4 colour;

const vec2 texMin = vec2(${TEX.left}., ${TEX.bottom}.), texSize = vec2(${TEX.right - TEX.left}., ${TEX.top - TEX.bottom}.);
const float cutR = ${CUT.right}., cutL = ${CUT.left}., cutLen = ${CUT.right - CUT.left}.;

vec2 uv(vec2 mm){ vec2 q = (mm - texMin) / texSize; return vec2(q.x, 1. - q.y); }

// millimetres along the tape, height on it (0 to 1), and side: 1 front, -1 back, 0 none
vec3 place(vec2 mm, float add){
  vec2 n = vec2(textureSize(along, 0)), t = uv(mm) * n - .5, f = fract(t);
  ivec2 i = ivec2(floor(t)), m = ivec2(n) - 1;
  vec3 main_ = texelFetch(along, clamp(i + ivec2(round(f)), ivec2(0), m), 0).rgb * 255.;
  if (main_.b < .5) return vec3(0.);
  float side = main_.b > 128.5 ? 1. : -1.;
  float s0 = (main_.r * 256. + main_.g) / 65535. * ${BASE}.;
  float s = 0., h = 0., w = 0.;
  for (int k = 0; k < 4; k++){
    ivec2 o = ivec2(k & 1, k >> 1);
    vec3 c = texelFetch(along, clamp(i + o, ivec2(0), m), 0).rgb * 255.;
    float sk = (c.r * 256. + c.g) / 65535. * ${BASE}.;
    if (c.b < .5 || (c.b > 128.5) != (side > 0.) || abs(sk - s0) > 4.) continue;
    float g = (o.x == 1 ? f.x : 1. - f.x) * (o.y == 1 ? f.y : 1. - f.y) + 1e-4;
    s += sk * g; w += g; h += (c.b - (side > 0. ? 129. : 1.)) / 126. * g;
  }
  return vec3(s / w + add, h / w, side);
}

float bar(float d, float half_, float px){ return clamp((half_ - abs(d)) / px + .5, 0., 1.) * min(1., half_ * 2. / px + .0); }

// x: black ink, y: red ink
vec2 print(vec3 at, float px){
  float s = at.x, y = at.y * 20.;
  if (s < 10. || s > ${BASE}. + extra - 10.) return vec2(0.);
  float mm = floor(s + .5), n10 = mod(mm, 10.), n5 = mod(mm, 5.);
  float tall = n10 < .5 ? 5.5 : n5 < .5 ? 3.8 : 2.35;
  float fine = bar(s - mm, .125, max(px, .06)) * smoothstep(tall + .1, tall - .1, y);
  float flat_ = .25 * (smoothstep(2.6, 2.2, y) + .1 * smoothstep(5.6, 5., y));
  float ink = mix(fine, flat_, smoothstep(.55, 1.1, px));
  if (n10 < .5) ink = max(ink, bar(s - mm, .125, max(px, .06)) * smoothstep(17.4, 17.6, y));
  if (at.z < 0.) return vec2(ink * .9, 0.);
  // the numbers, one for each centimetre
  float c = floor(s / 10.), num = c + 1.;
  bool ten = mod(num, 10.) < .5;
  float many = num > 99.5 ? 3. : num > 9.5 ? 2. : 1.;
  float em = ten ? 10.67 : 8.5; if (many > 2.5) em *= ten ? .62 : .70;
  float step_ = em * .49, x = (c * 10. + 5. - s) + step_ * many * .5;
  float d = floor(x / step_);
  if (d >= 0. && d < many){
    float div = many - 1. - d, digit = mod(floor(num / pow(10., div) + .001), 10.);
    vec2 cell = vec2((x - (d + .5) * step_) / em * 128. / 96. + .5, .5 - (y - 10.6) / em * 128. / 144.);
    if (cell.x > .02 && cell.x < .98 && cell.y > .02 && cell.y < .98){
      float lod = max(0., log2(px / em * 128.) - .35);
      float a = textureLod(digits, vec2((digit + cell.x) / 10., (cell.y + (ten ? 1. : 0.)) / 2.), min(lod, 5.)).r;
      if (ten) return vec2(ink, a);
      ink = max(ink, a);
    }
  }
  return vec2(ink, 0.);
}

vec4 blank(vec2 mm, float lod){
  // the picture's own edge must not smear
  if (mm.x < texMin.x + 1. || mm.x > texMin.x + texSize.x - 1. || mm.y < texMin.y + 1. || mm.y > texMin.y + texSize.y - 1.) return vec4(0.);
  return textureLod(tape, uv(mm), lod);
}

void main(){
  vec2 mm = eye + (gl_FragCoord.xy - size * .5) / scale;
  float px = 1. / scale;

  // cloth: one woven repeat, 520 mm wide, with soft folds over it
  vec2 cu = vec2(mm.x / 520., -mm.y / 374.06);
  vec3 weave = texture(cloth, cu).rgb;
  float fold = texture(folds, mm * vec2(1., -1.) / 2300. + vec2(.13, .31)).r / .502;
  float broad = texture(folds, mm.yx / 5200. + .4).r / .502;
  vec3 ground = weave * mix(1., fold, .8) * mix(1., broad, .3);

  // which part of the tape is this?
  float grown = cutLen + extra, t = clamp((cutR - mm.x) / grown, 0., 1.);
  vec2 q = mm; q.y -= sway * sin(t * 3.14159) * step(0.001, t);
  float lod = max(0., log2(px * float(textureSize(tape, 0).x) / texSize.x) - .5);
  vec4 c, soft; vec3 at;
  if (mm.x > cutR){ c = blank(q, lod); soft = blank(q, lod + 5.); at = place(q, 0.); }
  else if (mm.x < cutR - grown){ q.x += extra; c = blank(q, lod); soft = blank(q, lod + 5.); at = place(q, extra); }
  else {
    vec2 a = vec2(cutR, q.y), b = vec2(cutL, q.y);
    c = mix(blank(a, lod), blank(b, lod), t); soft = mix(blank(a, lod + 5.), blank(b, lod + 5.), t);
    at = place(a, cutR - mm.x);
  }

  // where there is a tape, its colour; where there is only shadow, black
  float solid = clamp(max(c.r, c.g) / max(c.a, .001) * 5., 0., 1.);
  vec3 dim = mix(vec3(1.16, .88, .80) * c.a, vec3(c.a), solid);
  vec3 lit = ground * clamp(1. - dim, 0., 1.);
  lit += max(soft.rgb - .02, 0.) * vec3(.10, .075, .01) * (1. - c.a);   // light bounced off the tape

  if (at.z != 0. && solid > .2){
    vec2 e = vec2(.25, 0.);
    float slope = mm.x <= cutR && mm.x >= cutR - grown ? 1. : clamp(abs(place(q + e, 0.).x - place(q - e, 0.).x) / .5, .6, 6.);
    if (slope > 5.9) slope = 1.;
    vec2 ink = print(at, px * slope);
    c.rgb *= 1. - ink.x * vec3(.90, .885, .60);
    c.rgb *= mix(vec3(1.), vec3(.86, .19, .45), ink.y);
  }
  lit += c.rgb;
  vec2 v = gl_FragCoord.xy / size - .5;
  colour = vec4(lit * (1. - dot(v, v) * .32), 1.);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export async function metre(root) {
  const canvas = root.querySelector("canvas");
  const handle = root.querySelector("[data-pull]");
  const min = Number(root.dataset.min), max = Number(root.dataset.max), step = Number(root.dataset.step);
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new Set();
  let want = Number(root.dataset.start), now = want, speed = 0, sway = 0, swaySpeed = 0;
  let dragging = false, raf = 0, last = 0, view = null, draw = null;

  // How much of the width the word fills. It grows first, then the camera backs away.
  const share = (metres) => {
    const narrow = root.clientWidth < 700;
    const from = narrow ? 0.74 : 0.6, to = narrow ? 0.9 : 0.89;
    const t = clamp(Math.log(metres / min) / Math.log(max / min), 0, 1);
    return from + (to - from) * t;
  };
  const layout = (metres) => {
    const w = root.clientWidth, h = root.clientHeight, narrow = w < 700;
    const extra = metres * 1000 - BASE;
    const width = WORD.right - TIP.x + extra;
    const scale = (w * share(metres)) / width;
    const edge = w * (narrow ? 0.05 : 0.0425);
    const middle = h * (narrow ? (h < 620 ? 0.53 : 0.46) : h < 560 ? 0.55 : 0.5);
    const eyeX = WORD.right + edge / scale - w / 2 / scale;
    const eyeY = WORD.middle + (middle - h / 2) / scale;
    const tip = { x: (TIP.x - extra - eyeX) * scale + w / 2, y: h / 2 - (TIP.y - eyeY) * scale };
    return { w, h, extra, scale, eyeX, eyeY, tip };
  };

  const show = () => {
    view = layout(now);
    handle.style.transform = `translate(${view.tip.x}px, ${view.tip.y}px)`;
    draw?.(view, sway);
  };
  const tell = () => {
    const metres = Math.round(want / step) * step;
    handle.setAttribute("aria-valuenow", metres.toFixed(2));
    for (const f of listeners) f(metres);
  };
  // A light spring, so the tape follows the hand with a little weight. Steps are fixed at 240 a second.
  const move = (seconds) => {
    for (let left = Math.min(seconds, 0.05); left > 0; left -= 1 / 240) {
      const dt = Math.min(left, 1 / 240);
      const k = dragging ? 420 : 150, c = dragging ? 38 : 19;
      speed += ((want - now) * k - speed * c) * dt;
      now += speed * dt;
      swaySpeed += (-sway * 900 - swaySpeed * 9 + clamp(speed, -4, 4) * 420) * dt;
      sway += swaySpeed * dt;
    }
    return Math.abs(want - now) > 0.0002 || Math.abs(speed) > 0.002 || Math.abs(sway) > 0.02 || Math.abs(swaySpeed) > 0.5;
  };
  const tick = (time) => {
    const busy = move(last ? (time - last) / 1000 : 1 / 60);
    last = time;
    show();
    raf = busy || dragging ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const set = (metres, snap = true) => {
    want = clamp(snap ? Math.round(metres / step) * step : metres, min, max);
    tell();
    if (still.matches) { now = want; speed = sway = swaySpeed = 0; show(); } else wake();
  };

  // Pull: find the length whose end sits under the finger
  let grab = 0;
  const lengthAt = (x) => {
    let a = min, b = max;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (layout(m).tip.x > x) a = m; else b = m; }
    return (a + b) / 2;
  };
  handle.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    handle.setPointerCapture(e.pointerId);
    dragging = true;
    grab = e.clientX - root.getBoundingClientRect().left - layout(want).tip.x;
    root.dataset.held = "";
  });
  handle.addEventListener("pointermove", (e) => {
    if (dragging) set(lengthAt(e.clientX - root.getBoundingClientRect().left - grab), false);
  });
  const drop = () => { if (!dragging) return; dragging = false; delete root.dataset.held; set(want); };
  handle.addEventListener("pointerup", drop);
  handle.addEventListener("pointercancel", drop);
  handle.addEventListener("keydown", (e) => {
    // the tape grows to the left, so the left arrow makes it longer
    const by = { ArrowLeft: step, ArrowUp: step, ArrowRight: -step, ArrowDown: -step, PageUp: step * 5, PageDown: -step * 5 }[e.key];
    const to = e.key === "Home" ? min : e.key === "End" ? max : by ? want + by : null;
    if (to !== null) { e.preventDefault(); set(to); }
  });
  new ResizeObserver(show).observe(root);

  const api = {
    set, get length() { return want; }, min, max, step,
    on(f) { listeners.add(f); tell(); },
    // for filming and checks: moves the clock by hand
    advance(seconds, target) { cancelAnimationFrame(raf); raf = 1; if (target !== undefined) { want = target; tell(); } move(seconds); show(); },
  };
  show(); tell();

  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: root.hasAttribute("data-film") });
  if (!gl) { root.dataset.plain = ""; return api; }
  const base = new URL("img/", import.meta.url);
  try {
    const pictures = await Promise.all(PIECES.map(async (name) => {
      const answer = await fetch(new URL(name, base));
      if (!answer.ok) throw new Error(name);
      return createImageBitmap(await answer.blob(), { premultiplyAlpha: name === "tape.webp" ? "premultiply" : "none", colorSpaceConversion: "none" });
    }));
    const build = () => {
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const p = gl.getAttribLocation(program, "p");
      gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
      pictures.forEach((picture, i) => {
        const name = PIECES[i].split(".")[0], exact = name === "along", repeat = name === "cloth" || name === "folds";
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
        const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, exact ? gl.NEAREST : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, exact ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
        if (!exact) gl.generateMipmap(gl.TEXTURE_2D);
        if (name === "cloth" && sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        gl.uniform1i(gl.getUniformLocation(program, name), i);
      });
      const at = Object.fromEntries(["size", "eye", "scale", "extra", "sway"].map((n) => [n, gl.getUniformLocation(program, n)]));
      draw = (v, off) => {
        const ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(v.w * ratio), h = Math.round(v.h * ratio);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        gl.viewport(0, 0, w, h);
        gl.uniform2f(at.size, w, h); gl.uniform2f(at.eye, v.eyeX, v.eyeY);
        gl.uniform1f(at.scale, v.scale * ratio); gl.uniform1f(at.extra, v.extra); gl.uniform1f(at.sway, off);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    };
    build();
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); draw = null; root.dataset.plain = ""; });
    canvas.addEventListener("webglcontextrestored", () => { build(); delete root.dataset.plain; show(); });
    show();
    root.dataset.ready = "";
  } catch (error) {
    console.error("The tape could not be drawn:", error);
    draw = null; root.dataset.plain = "";
  }
  return api;
}
