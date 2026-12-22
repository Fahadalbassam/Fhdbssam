// A sheet of water made of characters.
// 1. A small scene (fish, lettering, leaves) is painted on a canvas, two by three dots per character.
// 2. A height field carries real waves across the same grid.
// 3. The graphics card bends the scene by the waves, then picks for every cell the character whose shape fits best.
// The scene's colours are data: red = brightness at night, green = vermilion, blue = darkness on white paper.
const CHARS = ` .'\`,-_:;~"^+=*/\\()<>?cvxosztjrfLJTYVXUCOQ0DGHNMWB8&%$#@`
const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`
const COMMON = `#version 300 es
precision highp float;
uniform vec2 uSize, uCell, uGrid;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }`
const CELLS = `${COMMON}
uniform sampler2D uScene, uWater, uShapes, uPast;
uniform vec4 uDrop; uniform float uTime, uFront, uFade, uPaper, uOwn; uniform vec3 uMoon; uniform int uCount;
out vec4 outCell;
// The drop's own rings are worked out exactly, so they stay round and move evenly: uDrop is its place, its age and the first ring's width.
vec2 rings(vec2 p) {
  float t = uDrop.z; if (t <= 0.) return vec2(0);
  vec2 v = p - uDrop.xy; float r = length(v), wide = uDrop.w * (1. + t * .55), lead = uDrop.w * (5.2 * t + .3);
  float behind = lead - r, train = smoothstep(-.7 * wide, .5 * wide, behind) * exp(-max(behind, 0.) / (wide * (1.1 + t * .9)));
  float strength = .62 * smoothstep(0., .12, t) * (1. - smoothstep(2.2, 3.4, t)) * exp(-t * .5) / sqrt(1. + r / (uDrop.w * 4.)) * smoothstep(0., wide * .5, r);
  return v / max(r, .001) * sin(behind / wide * 6.2832) * train * strength;
}
vec2 slope(vec2 p) {
  vec2 e = 1. / vec2(textureSize(uWater, 0)), uv = p / uSize;
  return rings(p) + vec2(texture(uWater, uv + vec2(e.x, 0)).r - texture(uWater, uv - vec2(e.x, 0)).r, texture(uWater, uv + vec2(0, e.y)).r - texture(uWater, uv - vec2(0, e.y)).r);
}
void main() {
  vec2 cell = floor(gl_FragCoord.xy), mid = (cell + .5) * uCell;
  // how far the light has come: 0 is night, .2 is white, above .5 the page shows through
  float reach = length(mid - uMoon.xy) - (noise(mid * .006 + uTime * .25) - .5) * 70. - texture(uWater, mid / uSize).r * 40.;
  float day = uPaper > .5 ? 1. : clamp((uFront - reach) / 520., 0., 1.);
  day = floor(day * 255. + .5) / 255.; // as it will be stored, so both passes agree on which side of the edge a cell is
  float still = smoothstep(.2, .8, day), light[6]; float top = 0., red = 0., weight = 0., body = 0.;
  float near = uPaper > .5 ? 0. : smoothstep(-220., -10., uFront - reach); // the light is close: leaves, lotus and lettering melt into the water before it reaches them
  for (int k = 0; k < 6; k++) {
    vec2 p = (cell + (vec2(k % 2, k / 2) + .5) / vec2(2, 3)) * uCell, g = slope(p), q = p + g / (1. + length(g) * 2.2) * uCell.x * 8. + vec2(noise(vec2(uTime * .5, p.y * .03)) - .5, 0) * uCell.x * 1.6 * (1. - still);
    vec4 s = texture(uScene, q / uSize); s.a *= 1. - near * (1. - smoothstep(.02, .1, s.b));
    float crest = smoothstep(.012, .3, dot(g, vec2(-.6, -.8))), dip = smoothstep(.02, .4, dot(g, vec2(.6, .8)));
    float n = noise(vec2(p.x * .011 + uTime * .09, p.y * .034 - uTime * .05)) * .65 + noise(vec2(p.x * .027 - uTime * .13, p.y * .08)) * .35;
    float line = smoothstep(.035, .0, abs(n - .5));
    float value;
    if (day < .2) {
      vec2 m = q - uMoon.xy; m.x += (noise(vec2(uTime * .7, p.y * .05)) - .5) * uMoon.z * (.05 + .16 * smoothstep(-.2, 1., m.y / uMoon.z));
      float d = length(m) / uMoon.z;
      float low = smoothstep(.05, .95, m.y / uMoon.z), bands = noise(vec2(p.x * .009 + uTime * .1, p.y * mix(.022, .07, low) - uTime * .3));
      float moon = smoothstep(1.02, .94, d + (bands - .5) * .3 * low) * (.36 + .2 * bands + .1 * smoothstep(.6, 1., d)) * mix(1., smoothstep(.2, .42, bands), low);
      float far = exp(-max(d - .9, 0.) * 1.3) * .16 * step(.62, hash(cell + 7.));
      float water = moon * (1. - dip * .7) + far + line * (.13 + .2 * exp(-max(d - 1., 0.) * 1.1)) + crest * .85;
      value = mix(water, s.r + crest * .3, s.a) * uFade;
      value = max(value, smoothstep(.0, .13, day));
    } else {
      vec2 c = (p / uSize - .5) * 2.;
      // on paper the moon's reflection is only a few broken glints, drawn once the pond is the page's own (uOwn)
      float glint = noise(vec2(p.x / uSize.x * 5. + uTime * .16, p.y / uSize.y * 17. - uTime * .22)) * .7 + noise(vec2(p.x / uSize.x * 13. - uTime * .2, p.y / uSize.y * 31.)) * .3;
      float pool = uPaper * uOwn * (1. - smoothstep(.5, .86, length(c))) * smoothstep(.63, .8, glint);
      float fade = mix(smoothstep(.2, .4, day) * (1. - smoothstep(.45, 1., day)), uOwn * (1. - smoothstep(.6, 1., length(c))), uPaper);
      value = mix(pool * .3 + crest * .62 * fade, s.b, s.a);
    }
    light[k] = clamp(value, 0., 1.); top = max(top, light[k]); body += s.a * smoothstep(.02, .1, s.b) / 6.; red += s.g * s.a * light[k]; weight += light[k];
  }
  // a character stays until another fits clearly better, so slow movement does not make the picture flicker
  int best = 0, past = int(texelFetch(uPast, ivec2(cell), 0).r * 255. + .5); float close = 1e9, kept = 1e9;
  if (top > (past > 0 ? .04 : .06)) for (int i = 0; i < uCount; i++) {
    vec3 a = texelFetch(uShapes, ivec2(i, 0), 0).rgb, b = texelFetch(uShapes, ivec2(i, 1), 0).rgb; float off = 0.;
    for (int k = 0; k < 6; k++) { float want = pow(light[k] / top, 1.5) * mix(.1, 1., top), have = k < 3 ? a[k] : b[k - 3]; off += (want - have) * (want - have); }
    if (off < close) { close = off; best = i; }
    if (i == past && i > 0) kept = off;
  }
  if (kept < close * 1.3 + .035) best = past;
  if (day > .82) day = body > .5 ? .9 : 1.; // on the page a fish is solid: nothing shows through it. Leaves, lotus and lettering have no colour for paper, so they dissolve with the night
  outCell = vec4(float(best) / 255., top, red / max(weight, .001), day);
}`
const DRAW = `${COMMON}
uniform sampler2D uCells, uFont; uniform float uCount, uPaper; uniform ivec2 uType;
out vec4 outColor;
void main() {
  ivec2 dot_ = ivec2(gl_FragCoord.x, uGrid.y * float(uType.y) - gl_FragCoord.y), at = dot_ % uType; vec2 cell = vec2(dot_ / uType); // whole screen pixels only, so characters stay sharp
  vec4 c = texelFetch(uCells, ivec2(cell), 0);
  float mark = texelFetch(uFont, ivec2(int(c.r * 255. + .5) * uType.x + at.x, at.y), 0).r, ink = c.g, day = c.a;
  vec3 night = vec3(.012, .022, .036), glow = mix(vec3(.12, .25, .34), vec3(.95, .96, .91), smoothstep(.12, .8, ink));
  glow = mix(glow, vec3(1., .33, .13), c.b * .95);
  vec3 dark = night + glow * ink * ink * .13;
  dark = mix(dark, glow * mix(.55, 1.08, ink), mark);
  dark = mix(dark, vec3(1), smoothstep(.09, .19, day));
  vec3 paper = mix(vec3(.067, .075, .094), vec3(.85, .27, .15), c.b);
  float open = abs(day - .9) < .01 ? 0. : smoothstep(0., .1, day - .42 - hash(cell) * .3), print = mark * smoothstep(0., .8, ink);
  outColor = day < .2 ? vec4(dark, 1.) : mix(vec4(1.) * (1. - open), vec4(paper, 1.), print);
}`

function program(gl, source) {
  const p = gl.createProgram()
  for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, source]]) {
    const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s))
  }
  gl.linkProgram(p)
  const at = {}
  return { p, set: (type, name, ...v) => gl['uniform' + type](at[name] ??= gl.getUniformLocation(p, name), ...v) }
}

// Returns null where WebGL 2 is missing, so the page can simply go without.
export function asciiWater(canvas, { paper = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true })
  if (!gl) return null
  const cellPass = program(gl, CELLS), drawPass = program(gl, DRAW)
  const texture = filter => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const k of ['MIN_FILTER', 'MAG_FILTER']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], filter); for (const k of ['WRAP_S', 'WRAP_T']) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl.CLAMP_TO_EDGE); return x }
  const scene = texture(gl.LINEAR), water = texture(gl.LINEAR), shapes = texture(gl.NEAREST), font = texture(gl.NEAREST)
  let cells = texture(gl.NEAREST), past = texture(gl.NEAREST)
  const target = gl.createFramebuffer(), art = document.createElement('canvas'), pen = art.getContext('2d')
  let W, H, cw, ch, cols, rows, kw, kh, across, down, nx, ny, now, old, edge, seen, part = 0

  function type() { // draws the characters once at their real size and measures the shape of each
    const w = kw, h = kh, sheet = document.createElement('canvas'); sheet.width = w * CHARS.length; sheet.height = h
    const c = sheet.getContext('2d', { willReadFrequently: true }); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'
    c.font = `600 ${h * 0.98}px ui-monospace, Consolas, Menlo, monospace`
    ;[...CHARS].forEach((s, i) => { c.save(); c.beginPath(); c.rect(i * w, 0, w, h); c.clip(); c.fillText(s, (i + 0.5) * w, h * 0.77); c.restore() })
    const px = c.getImageData(0, 0, sheet.width, h).data, sum = new Float32Array(CHARS.length * 6), area = new Float32Array(6)
    for (let y = 0; y < h; y++) for (let x = 0; x < sheet.width; x++) {
      const i = Math.floor(x / w), k = Math.floor((x - i * w) / w * 2) + 2 * Math.floor(y / h * 3)
      sum[i * 6 + k] += px[(y * sheet.width + x) * 4 + 3] / 255; if (!i) area[k]++
    }
    let most = 0; sum.forEach((v, i) => { sum[i] = v / area[i % 6]; most = Math.max(most, sum[i]) })
    const data = new Float32Array(CHARS.length * 8)
    for (let i = 0; i < CHARS.length; i++) for (let k = 0; k < 6; k++) data[(Math.floor(k / 3) * CHARS.length + i) * 4 + k % 3] = sum[i * 6 + k] / most
    gl.bindTexture(gl.TEXTURE_2D, shapes); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, CHARS.length, 2, 0, gl.RGBA, gl.FLOAT, data)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, font); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  }
  const self = {
    pen,
    resize(columns, lines, type_) { // type_: a character's width and height in whole screen pixels, and screen pixels per page pixel
      cols = columns; rows = lines; [kw, kh] = type_
      cw = kw / type_[2]; ch = kh / type_[2]; W = cols * cw; H = rows * ch
      canvas.width = cols * kw; canvas.height = rows * kh; canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; art.width = cols * 2; art.height = rows * 3
      nx = cols; ny = rows * 2; part = 0; const tall = (cw / (ch / 2)) ** 2; across = 0.44 / (1 + tall); down = across * tall; now = new Float32Array(nx * ny); seen = new Float32Array(nx * ny); old = new Float32Array(nx * ny)
      edge = new Float32Array(nx * ny); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) edge[y * nx + x] = 0.99 - 0.1 * Math.max(0, 1 - Math.min(x, y, nx - 1 - x, ny - 1 - y) / 6) // waves die at the rim instead of bouncing
      for (const x of [cells, past]) { gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(cols * rows * 4)) }
      type()
    },
    poke(x, y, radius, amount) { // presses the water at a point, in pixels
      const cx = x / W * nx, cy = y / H * ny, rx = Math.max(1, radius / W * nx), ry = Math.max(1, radius / H * ny)
      for (let j = Math.max(1, Math.floor(cy - ry)); j <= Math.min(ny - 2, cy + ry); j++) for (let i = Math.max(1, Math.floor(cx - rx)); i <= Math.min(nx - 2, cx + rx); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry); if (d < 1) now[j * nx + i] += amount * (0.5 + 0.5 * Math.cos(d * Math.PI))
      }
    },
    flow(steps) { // moves the waves on; what is left of a step is blended in render(), so they glide at any frame rate
      for (part += steps; part >= 1; part--) { for (let y = 1; y < ny - 1; y++) for (let x = 1, i = y * nx + 1; x < nx - 1; x++, i++) old[i] = (2 * now[i] - old[i] + across * (now[i - 1] + now[i + 1] - 2 * now[i]) + down * (now[i - nx] + now[i + nx] - 2 * now[i])) * edge[i]
      ;[now, old] = [old, now] }
    },
    // Another sheet on the same grid can carry on exactly where this one is: its waves and its characters.
    part(left, top, columns, lines) {
      const cut = field => { const out = new Float32Array(columns * lines * 2); for (let y = 0; y < lines * 2; y++) for (let x = 0; x < columns; x++) out[y * columns + x] = field[(y + top * 2) * nx + x + left] || 0; return out }
      const marks = new Uint8Array(columns * lines * 4)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cells, 0); gl.readPixels(left, top, columns, lines, gl.RGBA, gl.UNSIGNED_BYTE, marks)
      return { now: cut(now), old: cut(old), part, marks }
    },
    take(from, left, top, columns, lines) { // the other way round: a small sheet becomes a part of this one
      for (let y = 0; y < lines * 2; y++) for (let x = 0; x < columns; x++) { const i = (y + top * 2) * nx + x + left; if (i >= 0 && i < now.length) { now[i] = from.now[y * columns + x]; old[i] = from.old[y * columns + x] } }
      part = from.part; gl.bindTexture(gl.TEXTURE_2D, cells); gl.texSubImage2D(gl.TEXTURE_2D, 0, left, top, columns, lines, gl.RGBA, gl.UNSIGNED_BYTE, from.marks)
    },
    carryOn(from) { now = from.now; old = from.old; part = from.part; gl.bindTexture(gl.TEXTURE_2D, cells); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, from.marks) },
    clear() { pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, art.width, art.height); pen.setTransform(art.width / W, 0, 0, art.height / H, 0, 0) },
    render({ time, moon = [0, 0, 1], front = -1e4, fade = 1, drop = [0, 0, 0, 1], own = 1 }) {
      ;[cells, past] = [past, cells]
      for (let i = 0; i < seen.length; i++) seen[i] = old[i] + (now[i] - old[i]) * part
      const load = (unit, x) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x) }
      load(0, scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art)
      load(1, water); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, nx, ny, 0, gl.RED, gl.FLOAT, seen)
      load(2, shapes); load(3, font); load(5, past)
      const common = ({ set }) => { set('2f', 'uSize', W, H); set('2f', 'uCell', cw, ch); set('2f', 'uGrid', cols, rows); set('1f', 'uPaper', paper ? 1 : 0) }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cells, 0); gl.viewport(0, 0, cols, rows); gl.useProgram(cellPass.p); common(cellPass)
      const a = cellPass.set; a('1i', 'uScene', 0); a('1i', 'uWater', 1); a('1i', 'uShapes', 2); a('1i', 'uPast', 5); a('1f', 'uOwn', own); a('1i', 'uCount', CHARS.length); a('1f', 'uTime', time); a('1f', 'uFront', front); a('1f', 'uFade', fade); a('3f', 'uMoon', ...moon); a('4f', 'uDrop', ...drop)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      load(4, cells); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(drawPass.p); common(drawPass)
      const b = drawPass.set; b('1i', 'uCells', 4); b('1i', 'uFont', 3); b('2i', 'uType', kw, kh); b('1f', 'uCount', CHARS.length)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    drop() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
  return self
}
