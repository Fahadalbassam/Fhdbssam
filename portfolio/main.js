// The 3D room: builds it, lights it, and moves the camera between its places.
import * as THREE from 'three'
import gsap from 'gsap'
import { mountFolders } from './folders.js'
import { PROJECTS } from './content.js'
import * as screens from './screens.js'
import { html, render } from './html.js'
import { createPost } from './post.js'
import { t, rtl, onLanguage, languageButton } from './i18n.js'
import { forRoom } from './picture-paths.js'
import { waiting, opened, stuck, progress, light as LIGHT, struggled, PORTFOLIO } from './opening.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const $ = id => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const still = reduced ? 0.001 : 1 // multiplies every duration

// ---------- scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('room'), antialias: false, powerPreference: 'high-performance' })
const SMALL = Math.min(window.screen.width, window.screen.height) < 600 // a phone: little graphics memory, and too few pixels to show full-size textures
const REST = LIGHT ? 1 : Math.min(devicePixelRatio, 1.5) // sharpness when nothing moves
let sharp = Math.min(REST, 1.25) // sharpness while moving, lowered automatically if frames run slow
renderer.setPixelRatio(REST)
renderer.shadowMap.enabled = true
renderer.shadowMap.autoUpdate = false
const post = createPost(renderer, LIGHT ? 2 : 4) // antialiasing, ambient occlusion and tone mapping happen in here
// The room is drawn only when something changed. Whatever changes it calls invalidate().
let dirty = true, dirtyShadows = true
const invalidate = (shadows = false) => { dirty = true; dirtyShadows ||= shadows }
// Every animation asks for a redraw itself, so a change is never missed, however short: with reduced motion on, a whole move fits between two frames.
gsap.defaults({ onUpdate: () => invalidate(true) })
const viewMoved = () => invalidate() // the camera moving does not change any shadow
// The room opens once its surfaces (wood, plaster, fabric) are in. Everything that hangs on them loads beside it and appears when it arrives,
// so one picture that never comes cannot keep the door shut.
const surfaces = new THREE.LoadingManager()
surfaces.onProgress = (url, done, all) => progress(done / all)
THREE.DefaultLoadingManager.onProgress = () => invalidate(true)
THREE.DefaultLoadingManager.setURLModifier(url => /^\/(art\/|disc\.)/.test(url) ? forRoom(url) : url) // the light version of every picture
const images = new THREE.ImageLoader()
const repaint = texture => { texture.needsUpdate = true; invalidate() }
const scene = new THREE.Scene()
scene.background = new THREE.Color('#120e0b')
scene.environmentIntensity = 1.1
const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 60)

// Every light has a visible source: the chandelier, the dusk outside the window, the desk lamp and the screens.
const light = (color, power, dist, x, y, z, parent = scene) => {
  const l = new THREE.PointLight(color, power, dist)
  l.position.set(x, y, z); parent.add(l); return l
}
const softShadow = (l, size, near, far, radius) => {
  l.castShadow = true; l.shadow.mapSize.setScalar(LIGHT ? size / 2 : size); l.shadow.camera.near = near; l.shadow.camera.far = far
  l.shadow.radius = radius; l.shadow.bias = -0.0008; l.shadow.normalBias = 0.012; return l
}
softShadow(light('#ffdcb8', 3.7, 0, 0.2, 2.02, -0.5), 1024, 0.05, 7, 6) // chandelier
const dusk = softShadow(new THREE.SpotLight('#8fb2ff', 46, 0, 0.36, 0.25), 1024, 1.5, 9, 5)
dusk.position.set(1.9, 3.2, -4.6); dusk.target.position.set(0.95, 1.55, -2.2); scene.add(dusk, dusk.target)
light('#b4c6f5', 0.42, 4, 0.95, 1.6, -1.7) // the glow of the sheer curtain
light('#a8c4ff', 0.16, 1.6, -0.75, 1.1, -1.55) // monitors
light('#ffe6cc', 0.5, 2.4, -1.75, 2.2, -1.25) // washes the medals wall
const tvGlow = light('#8fc0ff', 0, 3, -1.6, 0.85, 0.25)

// Reflections and bounced light come from the room itself, photographed from its middle. Until that photo exists the room reflects black.
// Going from no reflection to one makes the graphics card prepare every material a second time, with the page frozen: 20 seconds on a first
// visit. Black looks the same as none, and the photo that replaces it has the same size, so everything is prepared once, in the background.
const REFLECTION = 256
const black = (() => { const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(new THREE.Scene(), 0, 0.1, 100, { size: REFLECTION }); p.dispose(); return t.texture })()
scene.environment = black
function captureRoom() {
  const target = new THREE.WebGLCubeRenderTarget(REFLECTION, { type: THREE.HalfFloatType }), eye = new THREE.CubeCamera(0.05, 10, target)
  const pmrem = new THREE.PMREMGenerator(renderer), gl = renderer.getContext(); let last = null
  scene.environment = black; eye.position.set(-0.1, 1.35, 0.1); renderer.shadowMap.needsUpdate = true
  for (let bounce = 0; bounce < 2; bounce++) {
    eye.update(renderer, scene)
    const next = pmrem.fromCubemap(target.texture); scene.environment = next.texture; last?.dispose(); last = next
    // Chrome on Android refuses to draw point light shadows while a reflection is still plugged into the first slot, and the second bounce was lost
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, null); renderer.resetState()
  }
  target.dispose(); pmrem.dispose(); invalidate(true)
}

// ---------- materials ----------
const loader = new THREE.TextureLoader()
// The surfaces are large, so they are decoded in the background, already upside down, which is how WebGL wants them.
const surfaceLoader = new THREE.ImageBitmapLoader(surfaces).setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
// A screen is shown exactly as painted: alpha 0 tells post.js to leave these pixels alone.
const lit = map => new THREE.MeshBasicMaterial({ map, toneMapped: false, opacity: 0, blending: THREE.NoBlending })
const load = (url, color = true, wrap = THREE.MirroredRepeatWrapping) => {
  const surface = url.startsWith('/tex/'), t = surface ? new THREE.Texture() : loader.load(url)
  if (surface) {
    t.flipY = false
    surfaceLoader.load(SMALL ? url.replace('/tex/', '/tex/small/') : url, image => { t.image = image; for (const c of [t, ...t.userData.copies ?? []]) c.needsUpdate = true })
  }
  if (color) t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = wrap; t.anisotropy = 8
  return t
}
// the same image at another scale; it shares the original's memory
const rescaled = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); (t.userData.copies ??= []).push(c); return c }
// Scanned surfaces (Poly Haven, CC0). They tile, and must not be mirrored or their relief would point the wrong way.
const scan = (name, color = false) => load(`/tex/${name}.webp`, color, THREE.RepeatWrapping)
const T = { wood: scan('wood', true), woodNormal: scan('wood-normal'), woodRough: scan('wood-rough'), wallNormal: scan('wall-normal'), wallRough: scan('wall-rough'), linen: scan('linen-normal'), linenRough: scan('linen-rough'), crease: scan('crease-normal'), grain: load('/tex/grain.webp', false) }
const relief = k => new THREE.Vector2(k, k), LINEN = 0.271 // metres of cloth in one linen tile
// linen weave for a cloth whose texture coordinates run 0 to 1 over w by h metres
const woven = (w, h, k = 1) => ({ normalMap: rescaled(T.linen, w / LINEN, h / LINEN), normalScale: relief(k) })
const WOOD = '#623022', DARK = '#48241a', NAVY = '#26365c', RED = '#8e2f2f', CREAM = '#e8dcc4'
const KIND = { // what each surface is made of, and how many metres one texture tile covers
  wood: { size: [1.5, 1.5], props: { map: T.wood, normalMap: T.woodNormal, normalScale: relief(1.2), roughnessMap: T.woodRough, roughness: 1.75 } },
  cloth: { size: [LINEN, LINEN], props: { normalMap: T.linen, normalScale: relief(1.4), roughnessMap: T.linenRough, roughness: 1.3 } },
  cotton: { size: [1.3, 1.3], props: { normalMap: T.crease, normalScale: relief(0.9), roughness: 0.95 } },
  leather: { size: [0.4, 0.4], props: { normalMap: T.crease, normalScale: relief(0.1), roughness: 0.48 } },
  velvet: { size: [1.1, 1.1], props: { normalMap: T.crease, normalScale: relief(0.3), roughness: 0.95, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color('#2c4468') } },
  plaster: { size: [3, 3], props: { normalMap: T.wallNormal, normalScale: relief(1.5), roughnessMap: T.wallRough, roughness: 1.35 } },
  plastic: { size: [0.1, 0.1], props: { bumpMap: T.grain, bumpScale: 0.35, roughness: 0.5 } },
}
const kindOf = { [WOOD]: 'wood', [DARK]: 'wood', '#5c3725': 'wood', '#6a4130': 'wood', '#7a4a30': 'wood', '#8d5a35': 'wood' }
const mat = (color, { kind = kindOf[color], ...extra } = {}) => {
  const props = { color, roughness: 0.8, ...KIND[kind]?.props, ...extra }
  delete props.r
  const m = props.sheen ? new THREE.MeshPhysicalMaterial(props) : new THREE.MeshStandardMaterial(props)
  m.userData.color = true; return m
}
// lays textures out in real-world metres, with wood grain running along the longest side
function worldUV(geo, size, dims) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, uv = g.attributes.uv
  const long = dims.indexOf(Math.max(...dims)), shift = Math.random() * 3
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a)
    const n = b.cross(c).toArray().map(Math.abs), face = n.indexOf(Math.max(...n))
    const axes = [0, 1, 2].filter(k => k !== face), u = axes.includes(long) ? long : axes[0], w = axes.find(k => k !== u)
    for (let k = i; k < i + 3; k++) uv.setXY(k, p.getComponent(k, u) / size[0] + shift, p.getComponent(k, w) / size[1] + shift * 1.7)
  }
  return g
}
const add = (parent, geo, m, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(geo, m)
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true
  parent.add(o); return o
}
// y is the underside of the shape, so things sit on top of each other
const box = (p, w, h, d, color, x, y, z, extra = {}) => {
  const small = Math.min(w, h, d), r = Math.min(extra.r ?? 0.008, small * 0.49)
  let geo = small < 0.006 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, r > 0.02 ? 5 : 2, r)
  const kind = KIND[extra.kind ?? kindOf[color]]
  if (kind) geo = worldUV(geo, kind.size, [w, h, d])
  return add(p, geo, mat(color, extra), x, y + h / 2, z)
}
const cyl = (p, r1, r2, h, color, x, y, z, extra) => add(p, new THREE.CylinderGeometry(r1, r2, h, 40), mat(color, extra), x, y + h / 2, z)
const lathe = (p, points, color, x, y, z, extra) => add(p, new THREE.LatheGeometry(points.map(q => new THREE.Vector2(...q)), 48), mat(color, { side: THREE.DoubleSide, ...extra }), x, y, z)
const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g }
const picture = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  draw(c.getContext('2d'), w, h); return t
}
// bends a flat sheet: fn gets a point and moves it
const sheet = (p, w, h, nx, ny, fn, m, x, y, z) => {
  const g = new THREE.PlaneGeometry(w, h, nx, ny), a = g.attributes.position, q = new THREE.Vector3()
  for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); fn(q); a.setXYZ(i, q.x, q.y, q.z) }
  g.computeVertexNormals(); return add(p, g, m, x, y, z)
}
// Furniture that never moves is joined into one piece per material, so the graphics chip gets far fewer objects to draw.
const fixed = [] // groups to join once everything is built
const LOOK = ['type', 'roughness', 'metalness', 'bumpScale', 'side', 'emissiveIntensity', 'transparent', 'opacity', 'sheen', 'toneMapped', 'blending', 'depthWrite', 'envMapIntensity']
function join(root) {
  root.updateMatrixWorld(true)
  const toRoot = root.matrixWorld.clone().invert(), sets = new Map()
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.geometry.attributes.uv || o.matrixWorld.determinant() < 0) return
    const m = o.material, key = [o.castShadow, o.receiveShadow, ...LOOK.map(k => m[k]), ...['map', 'normalMap', 'roughnessMap', 'bumpMap', 'emissiveMap'].map(k => m[k]?.uuid), m.color?.getHex(), m.emissive?.getHex(), m.normalScale?.x].join()
    sets.has(key) ? sets.get(key).push(o) : sets.set(key, [o])
  })
  for (const parts of sets.values()) {
    if (parts.length < 2) continue
    const pieces = parts.map(o => {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k)
      return g.applyMatrix4(toRoot.clone().multiply(o.matrixWorld))
    })
    const whole = new THREE.Mesh(mergeGeometries(pieces), parts[0].material)
    whole.castShadow = parts[0].castShadow; whole.receiveShadow = parts[0].receiveShadow
    parts.forEach(o => { o.removeFromParent(); o.geometry.dispose() }); root.add(whole)
  }
}
const METAL = { metalness: 0.9, roughness: 0.28 }, BRASS = '#c9a052'

// soft darkness where furniture meets the floor
const blobTex = picture(128, 128, c => {
  const g = c.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(0.55, '#0009'); g.addColorStop(1, '#0000')
  c.fillStyle = g; c.fillRect(0, 0, 128, 128)
})
const blob = (x, z, w, d, opacity = 0.6) => {
  const o = add(scene, new THREE.PlaneGeometry(w * 1.35, d * 1.35), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: opacity * 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), x, 0.002, z)
  o.rotation.x = -Math.PI / 2; o.castShadow = o.receiveShadow = false
}

// ---------- shell ----------
box(scene, 5.2, 0.1, 4.7, DARK, 0, -0.106, 0)
const planks = scan('floor', true), planksNormal = scan('floor-normal'), planksRough = scan('floor-rough')
for (const t of [planks, planksNormal, planksRough]) t.repeat.set(5 / 2.08, 4.6 / 2.08)
const floor = add(scene, new THREE.PlaneGeometry(5, 4.6), mat('#ffffff', { map: planks, normalMap: planksNormal, normalScale: relief(1.4), roughnessMap: planksRough, roughness: 0.85 }), 0, 0, 0)
floor.rotation.x = -Math.PI / 2; floor.castShadow = false
const WALL = { kind: 'plaster', r: 0.002 }
box(scene, 5.2, 2.8, 0.1, CREAM, 0, 0, -2.3, WALL).castShadow = false
box(scene, 0.1, 2.8, 4.6, CREAM, -2.55, 0, 0, WALL)
box(scene, 0.1, 2.8, 4.6, CREAM, 2.55, 0, 0, WALL)
for (const [w, d, x, z] of [[5, 0.05, 0, -2.225], [0.05, 4.5, -2.475, 0], [0.05, 4.5, 2.475, 0]]) {
  box(scene, w, 0.06, d, '#f6f1e6', x, 2.74, z); box(scene, w * (w > 1 ? 1 : 0.6), 0.05, d * (d > 1 ? 1 : 0.6), '#f6f1e6', x, 2.69, z) // moulding
  box(scene, w > 1 ? w : 0.025, 0.1, d > 1 ? d : 0.025, WOOD, w > 1 ? 0 : Math.sign(x) * 2.487, 0, w > 1 ? -2.237 : 0)
}

// ceiling, the wall behind you and its door. They face inwards only, so a camera outside the room sees through them.
const inside = (w, h, m, x, y, z, rx, ry) => { const p = add(scene, worldUV(new THREE.PlaneGeometry(w, h), (m.map === T.wood ? KIND.wood : KIND.plaster).size, [w, h, 0]), m, x, y, z); p.rotation.set(rx, ry, 0); p.castShadow = false; return p }
inside(5.1, 4.7, mat('#f3ede1', KIND.plaster.props), 0, 2.79, 0, Math.PI / 2, 0)
inside(5, 2.8, mat(CREAM, KIND.plaster.props), 0, 1.4, 2.28, 0, Math.PI)
inside(1.06, 2.16, mat(WOOD), -0.95, 1.08, 2.272, 0, Math.PI)
inside(0.92, 2.06, mat(DARK), -0.95, 1.03, 2.268, 0, Math.PI)
for (const [y, h] of [[1.52, 0.8], [0.52, 0.72]]) inside(0.64, h, mat(WOOD), -0.95, y, 2.264, 0, Math.PI)
const knob = add(scene, new THREE.SphereGeometry(0.028, 20, 14), mat(BRASS, METAL), -1.33, 1.02, 2.235); knob.castShadow = false

// crystal chandelier
const ch = group(0.2, 2.1, -0.5) // hangs around the light, so it must not shade the whole ceiling
cyl(ch, 0.006, 0.006, 0.7, BRASS, 0, 0, 0, METAL)
lathe(ch, [[0.001, -0.1], [0.03, -0.08], [0.018, -0.03], [0.045, 0], [0.02, 0.05], [0.012, 0.12]], BRASS, 0, 0, 0, METAL)
const crystal = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.55, envMapIntensity: 4 })
for (let i = 0; i < 8; i++) {
  const a = i * Math.PI / 4, x = Math.cos(a) * 0.23, z = Math.sin(a) * 0.23
  const curve = new THREE.CatmullRomCurve3([[0, 0, 0], [x * 0.5, -0.05, z * 0.5], [x, 0, z]].map(q => new THREE.Vector3(...q)))
  add(ch, new THREE.TubeGeometry(curve, 16, 0.005, 6), mat(BRASS, METAL))
  cyl(ch, 0.009, 0.009, 0.06, '#f7f0e0', x, 0.005, z)
  const flame = add(ch, new THREE.SphereGeometry(0.014, 12, 10), mat('#ffe2ad', { emissive: '#ffbf6b', emissiveIntensity: 3 }), x, 0.085, z); flame.scale.y = 1.7
  for (let k = 0; k < 3; k++) { const d = add(ch, new THREE.OctahedronGeometry(0.012), crystal, x * (1 - k * 0.3), -0.035 - (k % 2) * 0.03, z * (1 - k * 0.3)); d.scale.y = 1.8; d.castShadow = false }
}

const crystals = (parent, spots) => { // [x, y, z, size]
  const o = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), crystal, spots.length), m = new THREE.Matrix4()
  spots.forEach(([x, y, z, s], i) => o.setMatrixAt(i, m.makeScale(s, s * 1.5, s).setPosition(x, y, z)))
  parent.add(o); return o
}
{ const spots = [[0, -0.135, 0, 0.022]], at = (i, r, y) => new THREE.Vector3(Math.cos(i * Math.PI / 4) * r, y, Math.sin(i * Math.PI / 4) * r)
  for (let i = 0; i < 8; i++) for (let k = 1; k < 8; k++) { // swags from arm to arm, and from the stem down to each arm
    const t = k / 8, sag = Math.sin(t * Math.PI), a = at(i, 0.23, 0).lerp(at(i + 1, 0.23, 0), t), b = at(i, 0.02, 0.13).lerp(at(i, 0.22, 0.01), t)
    spots.push([a.x, a.y - sag * 0.055, a.z, 0.006], [b.x, b.y - sag * 0.05, b.z, 0.005])
  }
  crystals(ch, spots) }
ch.traverse(m => { m.castShadow = false })

// crystal wall lights: one between the curtain and the wardrobe, one above the TV
for (const [x, z, turn, power] of [[2.16, -2.25, 0, 0.55], [-2.5, 0.0, Math.PI / 2, 0.6]]) {
const sconce = group(x, 1.72, z); sconce.rotation.y = turn; fixed.push(sconce)
add(sconce, new THREE.SphereGeometry(0.045, 24, 12), mat(BRASS, METAL), 0, 0, 0.005).scale.z = 0.35
{ const spots = []
  for (const s of [-1, 1]) {
    const x = s * 0.075, z = 0.115
    add(sconce, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0.01], [x * 0.5, -0.045, z * 0.6], [x, -0.02, z]].map(q => new THREE.Vector3(...q))), 16, 0.006, 8), crystal)
    lathe(sconce, [[0.004, 0], [0.03, 0.006], [0.036, 0.016]], '#ffffff', x, -0.024, z, { transparent: true, opacity: 0.5, roughness: 0.05 })
    cyl(sconce, 0.008, 0.008, 0.055, '#f7f0e0', x, -0.015, z)
    add(sconce, new THREE.SphereGeometry(0.013, 12, 10), mat('#ffe2ad', { emissive: '#ffbf6b', emissiveIntensity: 3 }), x, 0.058, z).scale.y = 1.7
    for (let k = 0; k < 6; k++) spots.push([x + Math.cos(k * 1.05) * 0.034, -0.04 - (k % 2) * 0.012, z + Math.sin(k * 1.05) * 0.034, 0.007])
    for (let k = 1; k < 7; k++) spots.push([x * k / 7, 0.03 - Math.sin(k / 7 * Math.PI) * 0.05 - k * 0.005, 0.02 + z * 0.8 * k / 7, 0.005])
  }
  crystals(sconce, spots); sconce.traverse(m => { m.castShadow = false }) }
light('#ffd2a0', power, 3.2, 0, 0.08, 0.2, sconce) }

// window, sheer and striped curtains
const win = group(0.95, 0, -2.22)
box(win, 1.15, 1.6, 0.02, '#cfdcf2', 0, 0.75, 0, { emissive: '#6f8cd0', emissiveIntensity: 0.5 }).castShadow = false
box(win, 1.75, 0.1, 0.16, WOOD, 0, 2.4, 0.05)
const stripeArt = repeat => {
  const t = picture(256, 8, (c, w, h) => {
    c.fillStyle = NAVY; c.fillRect(0, 0, w, h)
    for (const [x, b, col] of [[24, 8, RED], [40, 26, '#e5d8bd'], [74, 6, RED], [130, 10, '#8a6a4a'], [164, 8, RED], [180, 34, '#e5d8bd'], [222, 6, RED]]) { c.fillStyle = col; c.fillRect(x, 0, b, h) }
  })
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, 1); return t
}
sheet(win, 1.2, 2.0, 160, 4, q => { q.z = Math.sin(q.x * 62) * 0.018 + Math.sin(q.x * 23) * 0.01 },
  mat('#ffffff', { side: THREE.DoubleSide, roughness: 1, emissive: '#7f97d8', emissiveIntensity: 0.32 }), 0, 1.38, 0.05).castShadow = false
dusk.map = picture(256, 256, (c, w) => { // the window as seen by the light: two soft-edged panes
  c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.filter = 'blur(7px)'; c.fillStyle = '#fff'
  for (const x of [58, 133]) for (const [y, h] of [[34, 70], [112, 104]]) c.fillRect(x, y, 66, h)
})
const curtainMat = mat('#ffffff', { map: stripeArt(3), side: THREE.DoubleSide, roughness: 0.95, ...woven(0.52, 2.12, 1.2) })
for (const side of [-1, 1]) {
  sheet(win, 0.52, 2.12, 110, 60, q => {
    const t = q.y / 2.12 + 0.5, tie = 0.4 // t runs from the floor to the rail
    const w = t > tie ? 0.36 + 0.64 * ((t - tie) / (1 - tie)) ** 0.8 : 0.36 + 0.3 * ((tie - t) / tie) ** 0.7
    const edge = side * 0.26
    q.z = Math.sin((q.x + 0.26) * 60) * 0.03 * (0.5 + w * 0.5); q.x = edge + (q.x - edge) * w
  }, curtainMat, side * 0.6, 1.36, 0.1)
  const tie = add(win, new THREE.TorusGeometry(0.1, 0.022, 10, 30), mat(RED, { roughness: 0.6 }), side * 0.765, 1.15, 0.1)
  tie.rotation.x = Math.PI / 2; tie.scale.set(1, 0.5, 1.4)
}

// bench with the folded clothes and shemagh
const bench = group(0.8, 0, -1.7); blob(0.8, -1.7, 0.95, 0.5)
const benchTop = box(bench, 0.9, 0.17, 0.44, '#ffffff', 0, 0.27, 0, { r: 0.06 })
{ const t = stripeArt(1); t.rotation = Math.PI / 2; benchTop.material.map = t
  const p = benchTop.geometry.attributes.position, uv = benchTop.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), (p.getZ(i) + p.getY(i)) * 3) }
box(bench, 0.84, 0.07, 0.38, WOOD, 0, 0.22, 0)
for (const x of [-0.36, 0.36]) for (const z of [-0.14, 0.14])
  lathe(bench, [[0.001, 0], [0.045, 0.005], [0.05, 0.03], [0.022, 0.07], [0.02, 0.12], [0.045, 0.2], [0.04, 0.25]], WOOD, x, 0, z)
for (const [i, c] of ['#41566b', '#3d4a3a', '#eef0f6'].entries()) box(bench, 0.32 - i * 0.02, 0.035, 0.28, c, -0.22, 0.44 + i * 0.034, 0, { kind: 'cloth', r: 0.016 })
sheet(bench, 0.42, 0.5, 40, 60, q => { q.z = Math.sin(q.x * 26 + q.y * 9) * 0.006 + 0.008; if (q.y < -0.2) { q.z -= (-0.2 - q.y) * 1.6; q.y = -0.2 - (-0.2 - q.y) * 0.4 } }, mat('#ffffff', {
  side: THREE.DoubleSide, roughness: 0.95,
  map: picture(512, 512, (c, w) => {
    c.fillStyle = '#f4efe9'; c.fillRect(0, 0, w, w); c.fillStyle = '#b3262b'
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2) { c.fillRect(x * 16, y * 16, 13, 13); c.fillRect(x * 16 + 11, y * 16 + 11, 5, 5) }
  }),
}), 0.2, 0.448, 0.03).rotation.x = -Math.PI / 2

for (const y of [0.463, 0.473]) add(bench, new THREE.TorusGeometry(0.082, 0.006, 10, 48), mat('#121214', { roughness: 0.75 }), 0.2, y, 0.02).rotation.x = -Math.PI / 2 // the agal, on the shemagh

// blue armchair
const VELVET = { kind: 'velvet' }, SEAT = '#1a2740'
const arm = group(1.84, 0, -1.63); arm.rotation.y = -0.6; blob(1.84, -1.63, 0.85, 0.8)
box(arm, 0.72, 0.3, 0.68, SEAT, 0, 0.02, 0, { ...VELVET, r: 0.025 })
box(arm, 0.47, 0.17, 0.58, SEAT, 0, 0.31, 0.06, { ...VELVET, r: 0.075 })
const back = box(arm, 0.62, 0.62, 0.2, SEAT, 0, 0.34, -0.27, { ...VELVET, r: 0.098 }); back.rotation.x = -0.16
for (const s of [-1, 1]) { // rolled arms
  box(arm, 0.14, 0.28, 0.66, SEAT, s * 0.305, 0.27, 0.02, { ...VELVET, r: 0.05 })
  const roll = add(arm, worldUV(new THREE.CapsuleGeometry(0.088, 0.52, 10, 28), KIND.velvet.size, [0.18, 0.7, 0.18]), mat(SEAT, VELVET), s * 0.335, 0.545, 0.025); roll.rotation.x = Math.PI / 2
}
{ // dark throw over one side of the back
  const H = 0.95, front = 0.5
  const throwOver = sheet(arm, 0.34, H, 40, 90, q => {
    const s = q.y + H / 2 - (H - front), bend = THREE.MathUtils.clamp(s / 0.1, -1, 1) * Math.PI / 2, over = Math.max(0, Math.abs(s) - 0.1), sag = Math.sin(q.x * 34 + s * 5) * 0.009 + Math.sin(q.x * 61 - s * 9) * 0.004
    q.set(q.x * (1 + over * 0.3) + s * 0.05, Math.cos(bend) * 0.1 - over, Math.sin(bend) * 0.132 + sag * Math.min(1, 0.3 + over * 4))
  }, mat('#1d1614', { side: THREE.DoubleSide, roughness: 1, ...woven(0.34, H, 1.5) }), 0.1, 0.875, -0.32)
  throwOver.rotation.x = -0.16
}

// bed with a rumpled duvet
const bed = group(0.35, 0, 1.2); blob(0.35, 1.2, 1.7, 2.05, 0.7)
box(bed, 1.6, 0.27, 1.95, '#1b2c40', 0, 0.03, 0, { kind: 'leather', r: 0.03 })
box(bed, 1.55, 0.22, 1.9, '#f4efe4', 0, 0.29, 0, { kind: 'cotton', r: 0.07 })
// tall padded headboard in the same blue, against the wall
box(bed, 1.7, 1.12, 0.09, '#1b2c40', 0, 0, 1.025, { kind: 'leather', r: 0.04 })
for (let i = 0; i < 4; i++) box(bed, 0.405, 0.6, 0.05, '#1e3147', -0.618 + i * 0.412, 0.48, 0.968, { kind: 'leather', r: 0.024 })
const wave = (x, y) => Math.sin(x * 7 + Math.sin(y * 5) * 1.6) * 0.5 + Math.sin(y * 9 + x * 4 + Math.sin(x * 11)) * 0.3 + Math.sin(x * 21 - y * 15 + Math.sin(y * 17) * 1.4) * 0.16
// The duvet's shape comes from a cloth simulation, saved as a 171 by 141 grid of points in tenths of a millimetre.
const duvet = add(bed, new THREE.BufferGeometry(), mat('#f6f1e6', { side: THREE.DoubleSide, roughness: 0.95, normalMap: rescaled(T.crease, 1.7, 1.4), normalScale: relief(0.45) }))
new THREE.FileLoader(surfaces).setResponseType('arraybuffer').load('/models/duvet.bin', data => {
  const NX = 171, NZ = 141, N = NX * NZ, index = [], uv = [], at = (i, j) => i * NZ + j
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    uv.push(i / (NX - 1), j / (NZ - 1)); const k = at(i, j)
    if (i < NX - 1 && j < NZ - 1) index.push(k, k + 1, k + NZ, k + NZ, k + 1, k + NZ + 1)
  }
  const under = Float32Array.from(new Int16Array(data), n => n / 10000), g = duvet.geometry
  g.setAttribute('position', new THREE.BufferAttribute(under, 3)); g.setIndex(index); g.computeVertexNormals()
  // a second layer above the first, closed around the edge, gives it a filling
  const n = g.attributes.normal.array, FILL = 0.032, points = new Float32Array(N * 6)
  points.set(under.map((p, i) => p + n[i] * FILL)); points.set(under, N * 3)
  const rim = [...Array(NX - 1).keys()].map(i => at(i, 0)).concat([...Array(NZ - 1).keys()].map(j => at(NX - 1, j)), [...Array(NX - 1).keys()].map(i => at(NX - 1 - i, NZ - 1)), [...Array(NZ - 1).keys()].map(j => at(0, NZ - 1 - j)))
  rim.forEach((p, i) => { const q = rim[(i + 1) % rim.length]; index.push(p, q, p + N, q, q + N, p + N) })
  g.setAttribute('position', new THREE.BufferAttribute(points, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([...uv, ...uv], 2)); g.setIndex(index); g.deleteAttribute('normal')
  duvet.geometry.computeVertexNormals(); duvet.geometry.computeBoundingSphere(); invalidate(true)
})
for (const [x, turn] of [[-0.38, 0.06], [0.38, -0.09]]) {
  const g = new THREE.SphereGeometry(1, 48, 32), a = g.attributes.position, sq = k => Math.sign(k) * Math.abs(k) ** 0.45
  for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i); a.setXYZ(i, sq(X) * 0.32, Y * 0.085 + wave(X * 1.4 + x, Z) * 0.006, sq(Z) * 0.2) }
  g.computeVertexNormals(); const o = add(bed, worldUV(g, KIND.cotton.size, [0.64, 0.17, 0.4]), mat('#f8f4ea', { kind: 'cotton' }), x, 0.57, 0.68); o.rotation.y = turn; o.rotation.x = 0.1
}

// ---------- PC ----------
const desk = group(-0.75, 0, -1.87); blob(-0.75, -1.87, 1.9, 0.8, 0.45)
box(desk, 1.78, 0.045, 0.72, DARK, 0, 0.705, 0, { roughness: 1.4, r: 0.014 })
box(desk, 1.66, 0.08, 0.6, WOOD, 0, 0.625, 0)
for (const x of [-0.82, 0.82]) for (const z of [-0.29, 0.29]) box(desk, 0.06, 0.63, 0.06, WOOD, x, 0, z)
box(desk, 1.6, 0.05, 0.03, WOOD, 0, 0.12, -0.29)
const SW = 0.64, SH = 0.4
const DESK = { w: 880, h: 550 } // the live PC page is always laid out at this size, then scaled to the monitor
const desktopArt = picture(DESK.w * 2, DESK.h * 2, () => {}) // painted by paintDesktop()
const PLASTIC = { kind: 'plastic' }
box(desk, SW + 0.03, SH + 0.04, 0.03, '#131315', 0, 0.875, -0.1, PLASTIC)
const screen = add(desk, new THREE.PlaneGeometry(SW, SH), lit(desktopArt), 0, 1.1, -0.083)
screen.castShadow = false
box(desk, 0.05, 0.16, 0.04, '#131315', 0, 0.75, -0.13, PLASTIC); box(desk, 0.24, 0.012, 0.17, '#131315', 0, 0.75, -0.12, PLASTIC)
const m2 = group(-0.6, 0.75, -0.06, desk); m2.rotation.y = 0.32
box(m2, 0.5, 0.33, 0.025, '#131315', 0, 0.12, 0, PLASTIC)
const m2s = add(m2, new THREE.PlaneGeometry(0.48, 0.305), lit(picture(480, 305, (c, w, h) => { // code editor
  c.fillStyle = '#1b1e27'; c.fillRect(0, 0, w, h); c.fillStyle = '#14161d'; c.fillRect(0, 0, 90, h)
  for (let i = 0; i < 17; i++) { let x = 108 + [0, 14, 28, 28, 14][i % 5]; for (let k = 0; k < 2 + i * 7 % 4; k++) { const l = 18 + (i * 37 + k * 53) % 62; c.fillStyle = ['#7fb4ff', '#e6c07b', '#98c379', '#c8ccd6'][(i + k) % 4]; c.fillRect(x, 16 + i * 17, l, 5); x += l + 8 } }
})), 0, 0.285, 0.0135); m2s.castShadow = false
box(m2, 0.2, 0.012, 0.14, '#131315', 0, 0, 0, PLASTIC); box(m2, 0.04, 0.13, 0.03, '#131315', 0, 0, -0.02, PLASTIC)
box(desk, 0.8, 0.004, 0.3, '#161618', 0.02, 0.75, 0.17, { kind: 'cloth' })
// keyboard with keys
box(desk, 0.32, 0.018, 0.12, '#55584f', -0.03, 0.754, 0.17, { r: 0.006 })
{ const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.019, 0.01, 0.019, 1, 0.003), mat('#e9e6dc'), 65), M = new THREE.Matrix4()
  for (let i = 0; i < 65; i++) keys.setMatrixAt(i, M.makeTranslation(-0.03 - 0.144 + (i % 13) * 0.024, 0.776, 0.125 + (i / 13 | 0) * 0.0225))
  keys.castShadow = true; desk.add(keys) }
const mouseShape = add(desk, new THREE.SphereGeometry(0.03, 24, 16), mat('#1a1a1c', { roughness: 0.4 }), 0.24, 0.762, 0.17); mouseShape.scale.set(1, 0.6, 1.6)
// mint thermos jug
const jug = group(-0.7, 0.75, 0.16, desk)
{ const p = [[0.001, 0], [0.058, 0]]; for (let i = 0; i <= 28; i++) p.push([0.06 + Math.sin(i * 1.55) * 0.0022 - Math.max(0, i - 21) ** 2 * 0.0005, 0.006 + i * 0.0068]); p.push([0.036, 0.205], [0.044, 0.225], [0.03, 0.238], [0.001, 0.24])
  lathe(jug, p, '#8fc9ae', 0, 0, 0, { roughness: 0.45 })
  const h = add(jug, new THREE.TorusGeometry(0.055, 0.009, 10, 30, Math.PI), mat('#8fc9ae', { roughness: 0.45 }), -0.052, 0.135, 0); h.rotation.z = Math.PI / 2 }
// blue water jug
lathe(desk, [[0.001, 0], [0.062, 0], [0.066, 0.02], [0.062, 0.07], [0.066, 0.08], [0.066, 0.15], [0.03, 0.19], [0.022, 0.205]], '#3f86c9', 0.42, 0.75, -0.17, { transparent: true, opacity: 0.55, roughness: 0.12 })
cyl(desk, 0.024, 0.024, 0.03, '#1f3f78', 0.42, 0.95, -0.17)
// laptop
const lap = group(0.5, 0.75, 0.2, desk); lap.rotation.y = -0.3
box(lap, 0.31, 0.012, 0.21, '#8e9196', 0, 0, 0, { metalness: 0.6, roughness: 0.4, r: 0.005 })
const lapLid = group(0, 0.012, -0.105, lap); lapLid.rotation.x = -0.28
box(lapLid, 0.31, 0.2, 0.007, '#3a3c40', 0, 0, 0, { metalness: 0.5, roughness: 0.4 })
add(lapLid, new THREE.PlaneGeometry(0.29, 0.178), new THREE.MeshBasicMaterial({ color: '#e9edf5' }), 0, 0.102, 0.0042).castShadow = false
// PC tower
box(desk, 0.2, 0.44, 0.42, '#0f0f11', -0.66, 0.01, 0.02, { ...PLASTIC, r: 0.012 })
box(desk, 0.15, 0.36, 0.004, '#19191c', -0.66, 0.05, 0.231)
for (let i = 0; i < 3; i++) add(desk, new THREE.SphereGeometry(0.006, 8, 8), mat('#fff', { emissive: '#ffb15c', emissiveIntensity: 2 }), -0.71 + i * 0.05, 0.42, 0.233)

// black desk lamp wearing the Al Qadsiah scarf
const scarf = group(0.76, 0.75, -0.24, desk); scarf.userData = { stop: 'scarf', glow: true }
cyl(scarf, 0.07, 0.075, 0.02, '#141416', 0, 0, 0, { roughness: 0.4 }); cyl(scarf, 0.008, 0.008, 0.56, '#141416', 0, 0.01, 0, { roughness: 0.4 })
const dome = group(-0.005, 0.5, 0.12, scarf); dome.rotation.set(0.75, 0, 0.12)
add(dome, new THREE.SphereGeometry(0.088, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat('#101012', { roughness: 0.32, side: THREE.DoubleSide }))
add(dome, new THREE.TorusGeometry(0.088, 0.003, 8, 48), mat('#1a1a1d', { roughness: 0.3 })).rotation.x = Math.PI / 2
cyl(dome, 0.02, 0.028, 0.05, '#141416', 0, 0.075, 0, { roughness: 0.4 })
const bulb = add(dome, new THREE.SphereGeometry(0.035, 16, 12), mat('#fff0d0', { emissive: '#ffc070', emissiveIntensity: 2.5 }), 0, 0.05, 0); bulb.castShadow = false
const lampSpot = softShadow(new THREE.SpotLight('#ffb878', 1.3, 3, 1.05, 0.7), 512, 0.05, 3, 4)
lampSpot.position.set(0, 0.03, 0); lampSpot.target.position.set(0, -1, 0); dome.add(lampSpot, lampSpot.target)
const scarfMat = mat('#c9bcbc', { map: load('/art/scarf.jpg'), ...woven(0.156, 0.5), roughness: 0.85, side: THREE.DoubleSide })
for (const s of [-1, 1]) {
  const L = 0.5
  sheet(scarf, 0.156, L, 24, 60, q => {
    const d = 0.5 - q.y / L, w = 0.45 + 0.55 * Math.min(1, d * 1.5) // narrow at the top, spreading as it falls
    const x = q.x
    q.x = x * w + s * (0.018 + 0.085 * Math.min(1, d * 1.35)); q.z = Math.sin(x * 48 + s) * 0.011 * (1.1 - w * 0.6) - 0.012 + d * 0.03
  }, scarfMat, 0, 0.345, 0.03)
}
// the loop over the top
sheet(scarf, 0.075, 0.1, 10, 16, q => { const a = q.y / 0.1 * Math.PI; q.z = Math.sin(a) * 0.028; q.y = Math.cos(a) * 0.028 }, mat('#8c141b', { kind: 'cloth', side: THREE.DoubleSide }), 0, 0.59, 0.0)

const chair = group(-0.45, 0, -1.02); chair.rotation.y = 0.35
const CH = { kind: 'cloth', normalScale: relief(1.02) }
for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.4, leg = box(chair, 0.27, 0.025, 0.035, '#1b1b1e', Math.cos(a) * 0.13, 0.06, Math.sin(a) * 0.13, { roughness: 0.4 }); leg.rotation.y = -a; add(chair, new THREE.SphereGeometry(0.028, 14, 10), mat('#0e0e10', { roughness: 0.4 }), Math.cos(a) * 0.25, 0.028, Math.sin(a) * 0.25) }
cyl(chair, 0.022, 0.028, 0.34, '#6a6b70', 0, 0.08, 0, METAL)
box(chair, 0.48, 0.09, 0.46, '#232327', 0, 0.42, 0, { ...CH, r: 0.043 })
const chairBack = box(chair, 0.44, 0.52, 0.07, '#232327', 0, 0.56, 0.23, { ...CH, r: 0.034 }); chairBack.rotation.x = 0.08
for (const x of [-0.26, 0.26]) { box(chair, 0.03, 0.18, 0.03, '#1b1b1e', x, 0.45, 0.02); box(chair, 0.055, 0.025, 0.26, '#1b1b1e', x, 0.62, 0.02, { r: 0.012 }) }
// striped woven basket
{ const p = [[0.001, 0], [0.15, 0]]; for (let i = 0; i <= 24; i++) p.push([0.155 + i * 0.0012 + Math.sin(i * 1.6) * 0.004, 0.005 + i * 0.011])
  const b = lathe(scene, p, '#ffffff', 0.3, 0, -1.93, { roughness: 0.95, map: picture(8, 256, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = ['#7a2433', '#efe7da', '#2b2438', '#7a2433'][i % 4]; c.fillRect(0, i * 16, w, 16) } }) }); blob(0.3, -1.93, 0.36, 0.36); b.castShadow = true }

// ---------- homelab rack (corner between the desk and the TV) ----------
const rack = group(-2.06, 0, -1.72); rack.rotation.y = 0.85; blob(-2.06, -1.72, 0.85, 0.85, 0.6)
const STEEL = { metalness: 0.5, roughness: 0.45 }
for (const x of [-0.255, 0.255]) { for (const z of [-0.22, 0.22]) box(rack, 0.03, 0.9, 0.03, '#17181b', x, 0.02, z, STEEL); box(rack, 0.006, 0.86, 0.42, '#1d1f23', x * 1.02, 0.04, 0, STEEL) }
box(rack, 0.5, 0.88, 0.01, '#1a1b1e', 0, 0.03, -0.215, STEEL) // back panel
for (const y of [0.02, 0.905]) box(rack, 0.55, 0.025, 0.48, '#17181b', 0, y, 0, STEEL)
const unit = (y, h, color) => box(rack, 0.476, h, 0.4, color, 0, y, 0.02, { ...STEEL, r: 0.004 }) // front face at z 0.22
const lamps = [] // status lights: [x, y, colour]
unit(0.05, 0.13, '#101113'); box(rack, 0.09, 0.045, 0.004, '#2c4a5c', -0.14, 0.095, 0.221, { emissive: '#4fb4e6', emissiveIntensity: 0.7 }); lamps.push([0.18, 0.115, '#5fe08f']) // UPS
unit(0.19, 0.19, '#2a2c32') // storage with four drives
for (let i = 0; i < 4; i++) { box(rack, 0.094, 0.15, 0.012, '#454850', -0.159 + i * 0.1, 0.21, 0.222, STEEL); box(rack, 0.06, 0.008, 0.012, '#8b8e96', -0.159 + i * 0.1, 0.235, 0.231, METAL); lamps.push([-0.159 + i * 0.1, 0.342, '#6cc4ff']) }
for (const y of [0.395, 0.485]) { // servers
  unit(y, 0.08, '#3a3d44'); for (let i = 0; i < 14; i++) box(rack, 0.012, 0.05, 0.004, '#0b0b0d', -0.2 + i * 0.022, y + 0.015, 0.221)
  lamps.push([0.15, y + 0.04, '#5fe08f'], [0.172, y + 0.04, '#5fe08f'], [0.194, y + 0.04, '#ffc35c'])
}
unit(0.61, 0.05, '#2c435c'); unit(0.71, 0.05, '#44474e') // switch and patch panel
const CABLES = ['#3f7fd1', '#e0a53a', '#d24b3d', '#4fae7b']
for (let i = 0; i < 12; i++) {
  const x = -0.19 + i * 0.03
  for (const y of [0.622, 0.722]) box(rack, 0.02, 0.016, 0.004, '#08080a', x, y, 0.221)
  lamps.push([x, 0.65, i % 5 === 3 ? '#ffc35c' : '#5fe08f'])
  if (i % 3 !== 2) add(rack, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 0.63, 0.222], [x + 0.004, 0.64, 0.255], [x + 0.008, 0.68, 0.268], [x + 0.004, 0.72, 0.255], [x, 0.73, 0.222]].map(q => new THREE.Vector3(...q))), 14, 0.0035, 6), mat(CABLES[i % 4], { roughness: 0.6 }))
}
for (const x of [-0.12, 0.09]) { box(rack, 0.17, 0.045, 0.17, '#34363c', x, 0.8, 0.12, { ...PLASTIC, r: 0.01 }); lamps.push([x + 0.06, 0.822, '#ffffff']) } // two mini PCs on a shelf
box(rack, 0.48, 0.012, 0.42, '#17181b', 0, 0.787, 0, STEEL)
const lampMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0042, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), lamps.length)
{ const M = new THREE.Matrix4(); lamps.forEach(([x, y], i) => lampMesh.setMatrixAt(i, M.makeTranslation(x, y, 0.226))); rack.add(lampMesh) }
function blink(some = true) { // network and disk activity
  const c = new THREE.Color()
  lamps.forEach(([, , color], i) => lampMesh.setColorAt(i, c.set(color).multiplyScalar(some && Math.random() < 0.3 ? 0.15 : 1)))
  lampMesh.instanceColor.needsUpdate = true; invalidate()
}
blink(false)
// two monitors: investments on one, local models on the other
const rackScreens = [['tracker', -1], ['models', 1]].map(([name, side]) => {
  const g = group(side * 0.196, 0.93, 0.02, rack); g.rotation.y = -side * 0.13
  box(g, 0.15, 0.01, 0.12, '#131315', 0, 0, 0, PLASTIC); box(g, 0.035, 0.05, 0.025, '#131315', 0, 0.005, -0.015, PLASTIC)
  box(g, 0.386, 0.236, 0.02, '#131315', 0, 0.035, 0.01, PLASTIC)
  const map = picture(1024, 595, () => {})
  add(g, new THREE.PlaneGeometry(0.37, 0.215), lit(map), 0, 0.153, 0.0205).castShadow = false
  return { name, map }
})
const paintRack = () => { for (const { name, map } of rackScreens) { screens[name](map.image.getContext('2d'), 1024, 595, t, rtl()); repaint(map) } }
paintRack()

// ---------- shoe rack (left wall, next to the door) ----------
const shoes = group(-2.3, 0, 1.72); shoes.rotation.y = Math.PI / 2; blob(-2.3, 1.72, 0.45, 0.85, 0.6)
const SHELVES = [0.07, 0.25, 0.43, 0.61, 0.79, 0.97], RACKWOOD = '#8d5a35'
{ // side panels with a scoop cut out between each shelf
  const s = new THREE.Shape(); s.moveTo(-0.14, 0); s.lineTo(0.15, 0)
  SHELVES.forEach((y, i) => { s.lineTo(0.15, y + 0.02); const up = SHELVES[i + 1]; if (up) s.bezierCurveTo(-0.01, y + 0.03, -0.01, up - 0.04, 0.15, up - 0.025) })
  s.lineTo(-0.1, 1.08); s.lineTo(-0.14, 1.08)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.018, bevelEnabled: false, curveSegments: 10 })
  for (const x of [-0.34, 0.358]) add(shoes, g, mat(RACKWOOD), x, 0, 0).rotation.y = -Math.PI / 2
  for (const y of SHELVES) box(shoes, 0.68, 0.016, 0.27, RACKWOOD, 0, y, 0.005)
}
// heels face the room, as in the photo. k runs from the heel (0) to the toe (1).
const mix = (stops, k) => { let i = 1; while (i < stops.length - 1 && k > stops[i][0]) i++; const [a, b] = [stops[i - 1], stops[i]]; return a[1] + (b[1] - a[1]) * THREE.MathUtils.smoothstep(k, a[0], b[0]) }
const shoeWidth = k => mix([[0, 0.052], [0.12, 0.068], [0.4, 0.064], [0.7, 0.092], [0.9, 0.078], [1, 0.038]], k)
function shoeBody(tall, low) { // a box pulled into the shape of a shoe
  const g = new THREE.BoxGeometry(1, 1, 1, 10, 8, 26), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const k = 0.5 - p.getZ(i), h = mix([[0, tall], [0.35, tall * 0.9], [0.65, tall * 0.66], [1, low]], k)
    const x = p.getX(i) * 2, y = p.getY(i) + 0.5, round = Math.sqrt(1 - 0.72 * y ** 3 * x * x) * (1 - 0.3 * y ** 2)
    p.setXYZ(i, x * shoeWidth(k) / 2 * round, y * h * (1 - 0.16 * x * x * y), 0.135 - k * 0.27)
  }
  g.computeVertexNormals(); return g
}
const soleShape = new THREE.Shape(Array.from({ length: 41 }, (_, i) => { const right = i <= 20, k = right ? i / 20 : (40 - i) / 20; return new THREE.Vector2((right ? 1 : -1) * (shoeWidth(k) / 2 + 0.003), k * 0.276 - 0.138) }))
const soleOf = h => new THREE.ExtrudeGeometry(soleShape, { depth: h, bevelEnabled: false })
function pair(x, shelf, { upper, sole, thick = 0.022, tall = 0.075, low = 0.035, stripes, heel, laces }) {
  for (const side of [-1, 1]) {
    const g = group(x + side * 0.054, SHELVES[shelf] + 0.016, 0.015, shoes); g.rotation.y = side * 0.05
    add(g, soleOf(thick), mat(sole, { roughness: 0.7 })).rotation.x = -Math.PI / 2
    add(g, shoeBody(tall, low), mat(upper, { roughness: 0.6 }), 0, thick, 0)
    const mouth = add(g, new THREE.SphereGeometry(1, 20, 12), mat('#0a0a0b', { roughness: 1 }), 0, thick + tall * 0.93, 0.072); mouth.scale.set(0.021, 0.008, 0.046); mouth.castShadow = false
    if (heel) box(g, 0.036, 0.036, 0.008, heel, 0, thick + tall * 0.42, 0.135, { r: 0.0035 })
    if (stripes) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const b = box(g, 0.004, tall * 0.62, 0.009, stripes, s * 0.0305, thick + 0.004, 0.018 - i * 0.02); b.rotation.set(0.42, 0, s * 0.16) }
    if (laces) for (let i = 0; i < 4; i++) box(g, 0.03, 0.003, 0.005, laces, 0, thick + tall * (0.86 - i * 0.07), 0.012 - i * 0.014)
  }
}
pair(-0.2, 5, { upper: '#1d1f23', sole: '#55585e', thick: 0.028, tall: 0.082, stripes: '#6d7178', laces: '#0d0d0f' }) // trail runners
pair(0.13, 5, { upper: '#1b2438', sole: '#3a3430', stripes: '#e6dfcf', heel: '#e6dfcf', laces: '#1b2438' })
pair(0.08, 4, { upper: '#dcd9d2', sole: '#cfccc4', thick: 0.027, laces: '#e8e6e0' })
pair(0.17, 2 + 1, { upper: '#17181b', sole: '#d9d9d6', thick: 0.028, stripes: '#e9e9e6', laces: '#0d0d0f' })
pair(0.2, 2, { upper: '#17120f', sole: '#0d0b0a', thick: 0.014, tall: 0.062, low: 0.03 }) // loafers
for (const side of [-1, 1]) { // white slides
  const g = group(-0.17 + side * 0.056, SHELVES[3] + 0.016, 0.015, shoes); add(g, soleOf(0.026), mat('#a9aab0', { roughness: 0.8 })).rotation.x = -Math.PI / 2
  const band = add(g, new THREE.CylinderGeometry(0.047, 0.05, 0.085, 28, 1, true, -Math.PI / 2, Math.PI), mat('#e4e4e8', { roughness: 0.6, side: THREE.DoubleSide }), 0, 0.018, -0.055); band.rotation.x = -Math.PI / 2; band.scale.z = 1.1
}

// ---------- old TV + PS2 (left wall, turned to face into the room) ----------
for (const p of Object.values(PROJECTS)) p.ready = images.loadAsync(p.logo).then(img => { p.img = img })
const drawLogo = (c, p, w, cy, k = p.logoW) => { const lw = w * k, lh = lw * p.img.height / p.img.width; c.drawImage(p.img, (w - lw) / 2, cy - lh / 2, lw, lh) }

const tvSide = group(-2.18, 0, 0.35); tvSide.rotation.y = Math.PI / 2; blob(-2.18, 0.35, 0.65, 1.85, 0.6)
box(tvSide, 1.75, 0.05, 0.6, WOOD, 0, 0.45, 0, { r: 0.012 })
for (const x of [-0.82, 0.82]) box(tvSide, 0.06, 0.45, 0.54, DARK, x, 0, 0)
box(tvSide, 1.6, 0.03, 0.5, DARK, 0, 0.16, 0)
const tv = group(0.42, 0.5, -0.02, tvSide); tv.rotation.y = -0.2
box(tv, 0.68, 0.56, 0.34, '#2b2a2f', 0, 0, 0.04, { ...PLASTIC, r: 0.028 }); box(tv, 0.5, 0.42, 0.24, '#222126', 0, 0.05, -0.2, { ...PLASTIC, r: 0.05 })
box(tv, 0.58, 0.44, 0.02, '#0b0b0d', 0, 0.1, 0.203, { roughness: 0.35, r: 0.009 })
for (let i = 0; i < 3; i++) cyl(tv, 0.013, 0.013, 0.012, '#8b8a90', 0.2 + i * 0.045, 0.04, 0.212, METAL).rotation.x = Math.PI / 2
for (let i = 0; i < 9; i++) box(tv, 0.004, 0.035, 0.004, '#0c0c0e', -0.28 + i * 0.012, 0.03, 0.21)
let tvCtx
const tvTex = picture(1024, 768, c => { tvCtx = c })
const bulge = q => { q.z = 0.02 * (1 - (q.x / 0.27) ** 2) * (1 - (q.y / 0.2) ** 2) }
sheet(tv, 0.52, 0.38, 24, 18, bulge, lit(tvTex), 0, 0.32, 0.214).castShadow = false
const glassFront = sheet(tv, 0.52, 0.38, 24, 18, bulge, new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.1, roughness: 0.06, metalness: 0.2, envMapIntensity: 3, depthWrite: false }), 0, 0.32, 0.2155)
glassFront.castShadow = false
let tvMode = 'off', tvProject = null, tvStart = 0
const SCREENS = {} // each project paints its own programme once its pictures are in
PROJECTS.suhail.ready = Promise.all([PROJECTS.suhail.ready, images.loadAsync('/art/suhail-steps.png')]).then(([, steps]) => { SCREENS.suhail = screens.suhail({ logo: PROJECTS.suhail.img, steps }) })
PROJECTS.jnbk.ready = PROJECTS.jnbk.ready.then(() => { SCREENS.jnbk = screens.jnbk({ logo: PROJECTS.jnbk.img }) })
SCREENS.farq = screens.farq(t, rtl())
const scanlines = picture(1024, 768, (c, w, h) => {
  c.fillStyle = '#00000014'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 2)
  const g = c.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.95); g.addColorStop(0, '#0000'); g.addColorStop(1, '#0004'); c.fillStyle = g; c.fillRect(0, 0, w, h)
}).image
function drawTV(now = performance.now()) {
  const c = tvCtx, w = 1024, h = 768
  c.direction = 'ltr'
  if (tvMode === 'off') { c.fillStyle = '#101317'; c.fillRect(0, 0, w, h) }
  if (tvMode === 'static') for (let y = 0; y < h; y += 7) for (let x = 0; x < w; x += 9) {
    const v = Math.random() * 230 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, y, 9, 7)
  }
  if (tvMode === 'on') {
    if (tvProject) SCREENS[tvProject]?.(c, w, h, reduced ? 4 : (now - tvStart) / 1000)
    else {
      c.fillStyle = '#1d3fae'; c.fillRect(0, 0, w, h)
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '700 150px Segoe UI'; c.fillText('فهد', w / 2, 360); c.font = '46px Segoe UI'; c.fillText(t('Pick a case to play it'), w / 2, 480)
    }
    c.drawImage(scanlines, 0, 0)
  }
  repaint(tvTex)
}
drawTV()
function playTV(project = null) {
  tvProject = project; tvMode = 'static'
  gsap.killTweensOf(tvGlow)
  gsap.fromTo(tvGlow, { intensity: 3 }, { intensity: 1.3, duration: 0.7 * still, ease: 'power1.in', onComplete: () => { tvMode = 'on'; tvStart = performance.now(); drawTV() } })
}

// PS2 slim, drawn a bit larger than life
const ps2 = group(-0.15, 0.5, 0.11, tvSide); ps2.userData = { act: () => togglePS2(), tip: 'PS2', glow: true }
const BLACK = { kind: 'plastic', roughness: 0.55, r: 0.004 }
box(ps2, 0.38, 0.034, 0.26, '#141417', 0, 0, 0, BLACK)
box(ps2, 0.105, 0.012, 0.26, '#1c1c20', -0.1375, 0.034, 0, BLACK)
box(ps2, 0.03, 0.009, 0.26, '#0c0c0e', -0.07, 0.034, 0, BLACK)
box(ps2, 0.075, 0.014, 0.07, '#0f0f11', -0.135, 0.008, 0.155, BLACK) // memory card sticking out
for (const x of [-0.01, 0.05]) box(ps2, 0.03, 0.007, 0.004, '#77777d', x, 0.012, 0.13)
cyl(ps2, 0.1, 0.1, 0.002, '#050506', 0.0675, 0.0335, 0)
const lid = group(0, 0.036, -0.13, ps2)
box(lid, 0.245, 0.011, 0.26, '#1c1c20', 0.0675, 0, 0.13, BLACK)
const disc = group(0.0675, 0.037, 0, ps2)
disc.userData = { drag: true, act: () => ps2Open || togglePS2(), tip: 'Drag to spin' }
const discSpin = group(0, 0, 0, disc)
const label = new THREE.TextureLoader().load('/disc.jpg'); label.colorSpace = THREE.SRGBColorSpace; label.anisotropy = 16
const face = new THREE.RingGeometry(0.0125, 0.096, 72)
const top_ = add(discSpin, face, new THREE.MeshStandardMaterial({ map: label, roughness: 0.4, emissive: '#fff', emissiveMap: label, emissiveIntensity: 0.25 }), 0, 0.001, 0)
top_.rotation.x = -Math.PI / 2
const under = add(discSpin, face, new THREE.MeshBasicMaterial({
  map: picture(512, 512, (c, w) => { // rainbow shine
    const g = c.createConicGradient(0, w / 2, w / 2)
    for (let i = 0; i <= 24; i++) g.addColorStop(i / 24, `hsl(${i * 60 % 360} ${i % 3 ? 45 : 8}% ${i % 3 ? 70 : 84}%)`)
    c.fillStyle = g; c.fillRect(0, 0, w, w)
  }),
}), 0, -0.001, 0)
under.rotation.x = Math.PI / 2
let ps2Open = false, spinSpeed = 0
let ps2Moves = null, rising = false // the disc is still on its way up
function togglePS2(open = !ps2Open, thenPlay = true) {
  if (open === ps2Open) return
  ps2Open = rising = open; spinSpeed = 0; ps2Moves?.kill()
  gsap.killTweensOf([lid.rotation, disc.position, disc.rotation, discSpin.rotation])
  const t = gsap.timeline({ defaults: { ease: 'power2.inOut' } }).timeScale(1 / still)
  ps2Moves = t
  if (open) {
    last = ps2; move('ps2')
    t.to(lid.rotation, { x: -1.35, duration: 0.6 }, 0.35)
      .to(disc.position, { y: 0.2, z: 0.1, duration: 0.8, ease: 'back.out(1.3)' }, 0.85)
      .to(disc.rotation, { x: 1.2, duration: 0.8 }, 0.85)
      .to(discSpin.rotation, { z: -Math.PI * 2, duration: 1.3, ease: 'power2.out' }, 1)
      .call(() => { rising = false; land() }, null, 1.65)
  } else {
    discSpin.rotation.z %= Math.PI * 2
    t.to(discSpin.rotation, { z: 0, duration: 0.5 }, 0)
      .to(disc.rotation, { x: 0, duration: 0.5 }, 0.1)
      .to(disc.position, { y: 0.037, z: 0, duration: 0.55 }, 0.15)
      .to(lid.rotation, { x: 0, duration: 0.4, ease: 'bounce.out' }, 0.7)
    if (thenPlay) { t.call(() => playTV(), null, 1.1); move('tv') }
  }
  caption()
}
// project cases standing next to the PS2
Object.entries(PROJECTS).forEach(([key, p], i) => {
  const g = group(-0.785 + i * 0.184, 0.502, -0.1 + i * 0.012, tvSide)
  g.rotation.set(-0.13, 0.1, 0)
  box(g, 0.172, 0.24, 0.02, '#17171a', 0, 0, 0, { roughness: 0.35, r: 0.005 })
  const art = picture(600, 860, () => {}), c = art.image.getContext('2d'), w = 600, h = 860
  Promise.all([p.ready, key === 'farq' && images.loadAsync('/art/farq-mark.png')]).then(([, mark]) => {
    c.fillStyle = p.color; c.fillRect(0, 0, w, h)
    if (key === 'suhail') { const s = c.createLinearGradient(0, 0, w, h); s.addColorStop(0, '#ffffff'); s.addColorStop(1, '#d5ebe1'); c.fillStyle = s; c.fillRect(0, 0, w, h) }
    if (mark) { c.globalAlpha = 0.16; c.drawImage(mark, 120, 330, 620, 620 * mark.height / mark.width); c.globalAlpha = 1; drawLogo(c, p, w, 210, 0.8) }
    else drawLogo(c, p, w, h * 0.44, key === 'jnbk' ? 0.74 : 0.84)
    if (key === 'suhail') { c.fillStyle = '#1f7f5c'; c.font = '700 54px Segoe UI'; c.textAlign = 'center'; c.letterSpacing = '22px'; c.fillText('SUHAIL', w / 2 + 11, 560) }
    repaint(art)
  })
  const cover = add(g, new THREE.PlaneGeometry(0.163, 0.233), new THREE.MeshPhysicalMaterial({ map: art, roughness: 0.5, clearcoat: 0.7, clearcoatRoughness: 0.12 }), 0, 0.12, 0.0104)
  cover.castShadow = false
  g.userData = { act: () => pickGame(key), tip: p.short ?? p.name, glow: true }
  p.case = g; p.home = g.position.clone()
})
let openProject = null
const onPage = { suhail: 'hackathons/suhail', farq: 'hackathons/jadwal', jnbk: 'projects/jnbk-sa' } // where each one is in the portfolio
const pageLink = (path, label) => html`<a class="next" href="${PORTFOLIO}#${path}" target="_blank" rel="noopener noreferrer">${t(label)} <i class="out" aria-hidden="true">&#8599;</i></a>`
function pickGame(key) {
  if (ps2Open) togglePS2(false, false)
  openProject = key; last = PROJECTS[key].case
  for (const p of Object.values(PROJECTS)) gsap.to(p.case.position, { y: p.home.y + (p === PROJECTS[key] ? 0.035 : 0), z: p.home.z + (p === PROJECTS[key] ? 0.07 : 0), duration: 0.45 * still, ease: 'power2.out', overwrite: true })
  playTV(key); move('project', showProject)
}
function showProject() {
  const p = PROJECTS[openProject], keys = Object.keys(PROJECTS)
  showCard(html`
    <button class="close" aria-label="${t('Close project')}">&times;</button>
    <h2>${t(p.name)}${p.arabic && !rtl() && html` <bdi lang="ar">${p.arabic}</bdi>`}</h2>
    <p class="place">${t(p.place)}</p><p class="track">${t(p.track)}</p>
    <p>${t(p.text)}</p>
    <dl>${factList(p.facts)}</dl>
    <p class="role"><b>${t('My part:')}</b> ${t(p.role)}</p>`, () => move('tv'), html`<div class="foot">${pageLink(onPage[openProject], 'See it in my portfolio')}<button class="next">${t('Next project')}</button></div>`)
  $('card').querySelector('button.next').onclick = () => keepFocus(() => pickGame(keys[(keys.indexOf(openProject) + 1) % keys.length]))
}
const factList = facts => facts.map(([a, b]) => html`<div><dt>${t(a)}</dt><dd>${t(b)}</dd></div>`)
function showHomelab() {
  showCard(html`
    <button class="close" aria-label="${t('Close')}">&times;</button>
    <h2>${t('Homelab')}</h2><p>${t('My own servers at home. They do two jobs.')}</p>
    <section><h3>Stockbot</h3><p>${t('My investment tracker. It follows market news and prices all day, tests trading ideas with simulated money, and compares them with the market.')}</p></section>
    <section><h3>${t('Local AI models')}</h3><p>${t('I run some models here on my own hardware, and train some of them on daily tasks.')}</p></section>`, () => move('room'), html`<div class="foot">${pageLink('projects/stockbot', 'See Stockbot')}</div>`)
}
function showCard(content, close, foot = '') {
  render($('card'), html`<div class="body">${content}</div>${foot}`)
  const x = $('card').querySelector('.close'); x.onclick = close; $('card').prepend(x) // stays put while the text scrolls, and the links come after it for the keyboard
  $('card').setAttribute('aria-label', $('card').querySelector('h2').textContent)
  $('card').classList.add('on'); $('card').inert = false
}
function hideCard() { $('card').classList.remove('on'); $('card').inert = true }
function closeProject() {
  if (!openProject) return
  openProject = null; hideCard()
  for (const p of Object.values(PROJECTS)) gsap.to(p.case.position, { ...xyz(p.home), duration: 0.45 * still, overwrite: true })
}

// ---------- medals and passes, taken from photos of the real ones ----------
const medals = group(-1.93, 2.02, -2.245)
const art = (url, extra = {}) => { const m = new THREE.MeshStandardMaterial({ map: load(url), roughness: 0.45, ...extra }); m.userData.color = true; return m }
const strap = (g, len, w, color, spread, x = 0, extra = {}) => { // a ribbon folded over its hook
  for (const s of spread ? [-1, 1] : [1]) {
    const lean = spread ? Math.atan2(spread, len) : 0, r = box(g, w, Math.hypot(len, spread), 0.0025, color, 0, 0, 0, { kind: 'cloth', normalScale: relief(0.85), ...extra })
    r.position.set(x + s * spread / 2, -len / 2, s * 0.0015); r.rotation.z = s * lean
  }
}
const clip = (g, y) => { // metal trigger clip
  add(g, new THREE.TorusGeometry(0.008, 0.0017, 8, 24), mat('#c5c7cb', METAL), 0, y - 0.006, 0.003)
  cyl(g, 0.0035, 0.0045, 0.018, '#c5c7cb', 0, y - 0.03, 0.003, METAL)
  const h = add(g, new THREE.TorusGeometry(0.0075, 0.0016, 8, 24), mat('#c5c7cb', METAL), 0, y - 0.038, 0.004); h.scale.y = 1.35
}
const roundMedal = (g, y, r, url) => {
  const e = cyl(g, r, r, 0.006, '#b9bbbf', 0, 0, 0, METAL); e.rotation.x = Math.PI / 2; e.position.set(0, y, 0)
  add(g, new THREE.CircleGeometry(r * 0.985, 72), art(url, { metalness: 0.4, roughness: 0.3, envMapIntensity: 1.6 }), 0, y, 0.0034).castShadow = false
  add(g, new THREE.TorusGeometry(r * 0.985, 0.0022, 10, 72), mat('#c9cbcf', METAL), 0, y, 0.0025)
}
const hangCard = (g, w, h, top, url, extra) => { box(g, w, h, 0.0022, '#e8e8ea', 0, top - h, 0, { r: 0.001 }); const f = add(g, new THREE.PlaneGeometry(w, h), art(url, extra), 0, top - h / 2, 0.0018); f.castShadow = false; return f }
const MEDALS = [
  { name: '3rd place, Last Man Standing 2023', sub: 'Powerlifting medal, 83 kg sub-junior', card: {
    facts: [['200 kg', 'squat'], ['120 kg', 'bench'], ['240 kg', 'deadlift'], ['560 kg', 'total']],
  }, len: 0.36, h: 0.165, make: g => {
    const strapArt = picture(128, 1200, (c, w, h) => {
      c.fillStyle = '#f1f0f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#15151a'; c.textAlign = 'center'; c.font = '900 37px "Arial Black", Arial'
      let y = 62; for (const l of 'LAST MAN STANDING COMPETITION 2023') { if (l !== ' ') c.fillText(l, w / 2, y); y += l === ' ' ? 18 : 32 }
    })
    images.loadAsync('/art/lms-logo.jpg').then(img => { strapArt.image.getContext('2d').drawImage(img, 20, 1058, 88, 129); repaint(strapArt) })
    box(g, 0.036, 0.355, 0.0025, '#eeedf3', 0, -0.355, 0, { kind: 'cloth' })
    add(g, new THREE.PlaneGeometry(0.036, 0.3375), new THREE.MeshStandardMaterial({ map: strapArt, roughness: 0.8 }), 0, -0.18, 0.0016).castShadow = false
    const H = 0.165, W = H * 504 / 670, pts = [[0.1984, 0.0164], [0.8591, 0.0284], [0.877, 0.0418], [0.9663, 0.4373], [0.9722, 0.9612], [0.9524, 0.9776], [0.0437, 0.9388], [0.0238, 0.9239], [0.0556, 0.4373], [0.1806, 0.0284]]
    const plate = group(0, -0.345, 0, g); plate.rotation.z = 0.035
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2((x - 0.53) * W, -y * H)))
    add(plate, new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false }), mat('#3b3b3e', { metalness: 0.7, roughness: 0.45 }), 0, 0, -0.002)
    add(plate, new THREE.PlaneGeometry(W, H), art('/art/lms.png', { alphaTest: 0.5, metalness: 0.35, roughness: 0.42 }), -0.03 * W, -H / 2, 0.0023).castShadow = false
  } },
  { name: '2nd place, Over Power 2024', sub: 'Powerlifting medal, 83 kg junior', card: {
    src: '/art/files/overpower-post.jpg', focus: '50%', alt: 'Close-up of the Over Power 2024 second place medal', facts: [['210 kg', 'squat'], ['142.5 kg', 'bench'], ['270 kg', 'deadlift'], ['622.5 kg', 'total, a meet best']],
    link: ['See the post on Instagram', 'https://www.instagram.com/p/DA4PUdyt6na/'] }, len: 0.3, h: 0.13, make: g => {
    strap(g, 0.27, 0.026, '#e9e8ec', 0.012)
    box(g, 0.052, 0.03, 0.003, '#d8a51c', 0, -0.297, 0.001, { metalness: 0.85, roughness: 0.3, bumpMap: T.grain, bumpScale: 3 })
    add(g, new THREE.TorusGeometry(0.0065, 0.0014, 8, 24), mat('#c5c7cb', METAL), 0, -0.302, 0.003)
    roundMedal(g, -0.358, 0.05, '/art/overpower.jpg')
  } },
  { name: '2nd place, The Kingdom Powerlifting 2024', sub: 'Powerlifting medal, 83 kg junior', card: {
    src: '/art/files/podium.jpg', alt: 'Fahad on the podium wearing this medal and badge', facts: [['215 kg', 'squat'], ['147.5 kg', 'bench'], ['252.5 kg', 'deadlift'], ['615 kg', 'total']] }, h: 0.3, make: g => {
    // the badge hangs behind the medal on the same hook, on a longer strap
    const badge = group(0.004, 0, -0.005, g)
    strap(badge, 0.36, 0.017, '#dcdbe2', 0.03)
    box(badge, 0.026, 0.03, 0.006, '#141416', 0, -0.388, 0, { roughness: 0.4 }); clip(badge, -0.388)
    hangCard(badge, 0.098, 0.151, -0.442, '/art/dome.jpg')
    const sleeve = box(badge, 0.11, 0.186, 0.005, '#ffffff', 0, -0.603, 0.0005, { transparent: true, opacity: 0.16, roughness: 0.08, envMapIntensity: 3, depthWrite: false }); sleeve.castShadow = false
    strap(g, 0.26, 0.028, '#12403f', 0.006)
    box(g, 0.046, 0.022, 0.005, '#c3c5c9', 0, -0.276, 0, METAL)
    roundMedal(g, -0.318, 0.054, '/art/strength.jpg')
  } },
  { name: 'agentX 2026', sub: 'Finalist, Logistics & Ports track', len: 0.32, h: 0.17, make: g => {
    strap(g, 0.27, 0.017, '#16244a', 0.02)
    box(g, 0.026, 0.03, 0.006, '#141416', 0, -0.298, 0, { roughness: 0.4 }); clip(g, -0.298)
    hangCard(g, 0.1, 0.154, -0.334, '/art/agentx.jpg', { roughness: 0.35 })
  } },
  { name: 'FARQ Hackathon 2026', sub: 'Finalist, 7th of 170 teams, with MegaByters', len: 0.3, h: 0.17, make: g => { // the real one is torn; its corner is rebuilt here
    strap(g, 0.27, 0.017, '#1d1d22', 0.02)
    box(g, 0.026, 0.03, 0.006, '#141416', 0, -0.298, 0, { roughness: 0.4 }); clip(g, -0.298)
    const f = add(g, new THREE.PlaneGeometry(0.108, 0.1535), art('/art/farq.png', { alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.35 }), 0, -0.338 - 0.0768, 0.002); f.castShadow = true
  } },
]
MEDALS.forEach((m, i) => {
  const g = group(-0.36 + i * 0.18, [0, -0.05, 0.05, -0.03, -0.01][i], 0.02, medals)
  box(g, 0.014, 0.022, 0.03, '#17171a', 0, -0.006, -0.008, { roughness: 0.4 })
  m.make(g); g.updateWorldMatrix(true, true)
  const c = new THREE.Box3().setFromObject(g), mid = c.getCenter(new THREE.Vector3())
  m.look = new THREE.Vector3(mid.x, c.min.y + m.h / 2, mid.z) // aim at the medal, not its ribbon
  g.userData = { tip: m.name, glow: true, act: () => {
    const phone = camera.aspect < 0.8, s = STOPS.medal, pair = m.h > 0.2 // the medal with its badge needs more room
    s.size = phone ? [0.2, m.h + 0.05] : pair ? [0.3, 0.46] : [0.24, 0.3]
    const seen = s.size[1] * camera.aspect
    // with a photo open, the medal moves aside so the two sit next to each other
    s.look = m.look.clone().add(phone ? v(0, 0, 0) : m.card ? v(-0.2 * seen, 0, 0) : v(0, -0.022, 0))
    openMedal = m; last = g; move('medal', showMedal); swing(g, 0.16)
  } }
})
let openMedal = null
function showMedal() {
  const { name, sub, card: p } = openMedal
  if (!p) { caption(html`<b>${t(name)}</b><br>${t(sub)}`); return $('actions').prepend(medalSteps()) }
  $('caption').hidden = true
  showCard(html`
    <button class="close" aria-label="${t('Close')}">&times;</button>
    ${p.src && html`<img class="photo" src="${forRoom(p.src)}" alt="${t(p.alt)}" style="--focus:${p.focus ?? '0%'}">`}
    <h2>${t(name)}</h2><p class="place">${t(sub)}</p>${p.text && html`<p>${t(p.text)}</p>`}
    ${p.facts && html`<dl>${factList(p.facts)}</dl>`}
    ${p.link && html`<a class="next" href="${p.link[1]}" target="_blank" rel="noopener noreferrer">${t(p.link[0])}</a>`}`, () => move('medals'))
  $('card').append(medalSteps())
}
// from one medal straight to its neighbour. The wall doesn't mirror in Arabic, so left always means the one on the left.
const stepMedal = by => medals.children[(MEDALS.indexOf(openMedal) + by + MEDALS.length) % MEDALS.length].userData.act()
function medalSteps() {
  const nav = document.createElement('div'); nav.className = 'steps'; nav.dir = 'ltr'
  render(nav, html`<button aria-label="${t('Previous medal')}">&#8249;</button><span>${MEDALS.indexOf(openMedal) + 1} / ${MEDALS.length}</span><button aria-label="${t('Next medal')}">&#8250;</button>`)
  const [back, on] = nav.querySelectorAll('button'); back.onclick = () => keepFocus(() => stepMedal(-1)); on.onclick = () => keepFocus(() => stepMedal(1))
  return nav
}
function swing(g, amount, delay = 0) {
  if (reduced) return
  gsap.killTweensOf(g.rotation)
  gsap.timeline({ delay }).to(g.rotation, { z: amount, duration: 0.14, ease: 'power2.out' }).to(g.rotation, { z: 0, duration: 2.2, ease: 'elastic.out(1,0.18)' })
}

// ---------- wardrobe (right wall) ----------
const ward = group(2.2, 0, 0.15); ward.rotation.y = -Math.PI / 2
box(ward, 2.46, 2.35, 0.04, DARK, 0, 0, -0.26)
box(ward, 2.5, 0.08, 0.6, WOOD, 0, 2.3, 0); box(ward, 2.46, 0.1, 0.56, WOOD, 0, 0, 0)
for (const x of [-1.22, -0.41, 0.41, 1.22]) box(ward, 0.03, 2.3, 0.54, WOOD, x, 0, 0)
const moulding = (w, h, t = 0.018) => {
  const rect = (S, a, b) => { const s = new S(); s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); return s }
  const frame = rect(THREE.Shape, w / 2, h / 2); frame.holes.push(rect(THREE.Path, w / 2 - t, h / 2 - t))
  return worldUV(new THREE.ExtrudeGeometry(frame, { depth: 0.002, bevelThickness: 0.007, bevelSize: 0.006, bevelSegments: 3 }), KIND.wood.size, [w, h, 0.01])
}
const doors = []
for (let i = 0; i < 6; i++) {
  const left = i % 2 === 0
  const hinge = group(-1.215 + i * 0.405 + (left ? 0 : 0.405), 0.1, 0.28, ward)
  const dx = (left ? 1 : -1) * 0.2025
  box(hinge, 0.398, 2.19, 0.03, WOOD, dx, 0, 0)
  for (const [y, h] of [[0.1, 0.6], [0.8, 1.29]]) { // a carved moulding around a raised panel
    add(hinge, moulding(0.29, h), mat(DARK), dx, y + h / 2, 0.014).castShadow = false
    box(hinge, 0.225, h - 0.065, 0.014, WOOD, dx, y + 0.0325, 0.012, { r: 0.006 }).castShadow = false
  }
  add(hinge, new THREE.SphereGeometry(0.016, 12, 10), mat(BRASS, METAL), (left ? 1 : -1) * 0.37, 1.02, 0.03)
  doors.push(hinge)
}
for (const y of [0.55, 0.92, 1.42, 1.825]) box(ward, 0.79, 0.025, 0.48, '#6a4130', 0, y, 0)
const wardLight = light('#ffd9a0', 0, 2, 1.75, 1.75, 0.15)
;['#6f7f8f', '#b9ae9c', '#3b4a63'].forEach((c, i) => box(ward, 0.32, 0.06, 0.3, c, -0.18, 0.575 + i * 0.062, 0.02))
;['#8e2f2f', '#e7e0d2'].forEach((c, i) => box(ward, 0.3, 0.07, 0.3, c, 0.2, 0.575 + i * 0.072, 0.02))
// record player
box(ward, 0.46, 0.08, 0.36, '#7a4a30', 0, 0.945, 0.03)
const platter = group(-0.04, 1.026, 0.03, ward)
const recordArt = cover => { // grooves, with the album cover as the round label
  const t = picture(512, 512, () => {}), c = t.image.getContext('2d')
  const draw = img => {
    c.fillStyle = '#121214'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#2b2b30'; c.lineWidth = 2
    for (let r = 96; r < 252; r += 8) { c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke() }
    c.save(); c.beginPath(); c.arc(256, 256, 84, 0, 7); c.clip(); c.fillStyle = '#8e2f2f'; c.fillRect(0, 0, 512, 512)
    if (img) c.drawImage(img, 172, 172, 168, 168)
    c.restore(); c.fillStyle = '#d8d8dc'; c.beginPath(); c.arc(256, 256, 7, 0, 7); c.fill(); repaint(t)
  }
  draw(); if (cover) images.loadAsync(cover).then(draw)
  return t
}
const platterDisc = add(platter, new THREE.CylinderGeometry(0.145, 0.145, 0.008, 48), [mat('#121214'), new THREE.MeshStandardMaterial({ map: recordArt(), roughness: 0.4 }), mat('#121214')], 0, 0.004, 0)
const needle = group(0.17, 1.045, -0.08, ward); box(needle, 0.012, 0.01, 0.2, '#c9c9cf', 0, 0, 0.1); needle.rotation.y = 0.15
// Fahad's records. They play through Spotify's own embedded player, which only loads on the first pick.
const RECORDS = [
  { song: 'The Tinker', by: 'Maruja, 2022', cover: '/art/tinker.jpg', id: '2ag6YV2ruIBMYfoVTKZrOo' },
  { song: 'No Words', by: 'The Smile, from Cutouts, 2024', cover: '/art/cutouts.jpg', id: '5RB2TnonJj7XY0xGWiqFFk' },
  { song: 'Cudi Montage', by: 'KIDS SEE GHOSTS, 2018', cover: '/art/ghosts.jpg', id: '4kUZvXB3LC3an3HX6h0s17' },
  { song: 'Many Men', by: "50 Cent, from Get Rich Or Die Tryin', 2003", cover: '/art/getrich.jpg', id: '5STdMlrBf6pqWiNE7WqxSi' },
  { song: 'Every Other Freckle', by: 'alt-J, from This Is All Yours, 2014', cover: '/art/allyours.jpg', id: '6BVBkKpZK09NmifUMZqj1z' },
  { song: 'Lithium', by: 'Evanescence, from The Open Door, 2006', cover: '/art/opendoor.jpg', id: '5YaLFRpqpUzgLLDcukNn0H' },
]
let picked = null, spinning = false
RECORDS.forEach((rec, i) => {
  const g = group(-0.262 + i % 3 * 0.262, i < 3 ? 1.445 : 1.85, 0.06, ward) // two shelves of three; g.rotation.x = -0.1
  rec.art = recordArt(rec.cover)
  const side = mat('#121214')
  rec.vinyl = add(g, new THREE.CylinderGeometry(0.115, 0.115, 0.005, 64), [side, new THREE.MeshStandardMaterial({ map: rec.art, roughness: 0.35 }), side], 0, 0.125, 0)
  rec.vinyl.rotation.x = Math.PI / 2
  const sleeve = mat('#e9e4da')
  add(g, new THREE.BoxGeometry(0.25, 0.25, 0.006), [sleeve, sleeve, sleeve, sleeve, new THREE.MeshStandardMaterial({ map: load(rec.cover), roughness: 0.55 }), sleeve], 0, 0.125, 0.008)
  g.userData = { tip: rec.song, glow: true, act: () => { last = g; pickRecord(picked === i ? null : i) } }; rec.stand = g
})
function setSpinning(on) { // follows the real player, so the needle only drops when there is music
  if (on === spinning) return
  spinning = on
  gsap.to(needle.rotation, { y: on ? -0.35 : 0.15, duration: 0.6 * still, overwrite: true })
}
function pickRecord(i) {
  picked = i
  RECORDS.forEach((r, j) => gsap.to(r.vinyl.position, { y: i === j ? 0.245 : 0.125, duration: 0.5 * still, ease: 'back.out(1.5)', overwrite: true }))
  if (i === null) { setSpinning(false); tell('pause') }
  else { platterDisc.material[1].map = RECORDS[i].art; playRecord(RECORDS[i]) }
  $('music').hidden = i === null // stays on screen wherever you go in the room
  if (i !== null && at !== 'record') move('record')
  else if (i === null && at === 'record') move('wardrobe')
  else { caption(); say() }
}
// Spotify's player stays inside its own sandboxed frame; no Spotify code runs in this page. The two only exchange
// the messages of Spotify's iframe API, and messages from anywhere else are ignored.
const SPOTIFY = 'https://open.spotify.com'
let player = null
const tell = command => player?.contentWindow?.postMessage({ command }, SPOTIFY)
function playRecord(rec) {
  setSpinning(false)
  player = document.createElement('iframe')
  player.title = 'Spotify'; player.width = '100%'; player.height = 80
  player.allow = 'autoplay; encrypted-media'
  player.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox')
  player.src = `${SPOTIFY}/embed/track/${encodeURIComponent(rec.id)}`
  $('player').replaceChildren(player) // a fresh frame each time, so records don't fill up the Back button
}
addEventListener('message', e => {
  if (!player || e.origin !== SPOTIFY || e.source !== player.contentWindow) return
  const { type, payload } = e.data ?? {}
  if (type === 'ready') { tell('load_complete_ack'); if (picked !== null) tell('play') }
  if (type === 'playback_update') setSpinning(picked !== null && payload?.isPaused === false && !payload.isBuffering)
})
$('stop').onclick = () => pickRecord(null)
function setDoors(open) {
  gsap.to(wardLight, { intensity: open ? 0.8 : 0, duration: 0.8 * still, delay: open ? 0.7 * still : 0, overwrite: true })
  ;[[2, -1], [3, 1]].forEach(([i, s]) => gsap.to(doors[i].rotation, { y: open ? s * 1.95 : 0, duration: 1 * still, delay: open ? 0.55 * still : 0, ease: 'power2.inOut', overwrite: true }))
}

// the shelf under the TV: game cases, a zip case, the open CD book, a closed one and a stack of loose discs
const cds = group(0, 0.19, 0, tvSide)
{
  const print = (url, extra) => { const map = load(url); return art(url, { map, emissive: '#fff', emissiveMap: map, emissiveIntensity: 0.3, ...extra }) }
  const flat = (p, w, h, m, x, y, z) => { const o = add(p, new THREE.PlaneGeometry(w, h), m, x, y, z); o.castShadow = false; return o }
  const TITLES = ['Alone in the Dark', 'Burnout Revenge', 'Deer Hunt 2005', 'Trophy Bucks', 'World at War', 'Cars', 'Black Hawk Down', 'Driver', 'Jak 3', 'Jampack 15', 'High Rollers', 'Madden 06', 'Midnight Club II', 'Dave Mirra 2', 'MLB 06', 'Motocross Mania 3', 'Spider-Man', 'Crazy Taxi']
  const TINTS = ['#7d7f80', '#a8341f', '#c8471f', '#8d6238', '#17181a', '#b3161b', '#8a6d1d', '#26282c', '#4c2b33', '#7a1216', '#5b1a22', '#3f7f8c', '#1b1c1f', '#b8171c', '#8f979d', '#7d8a4d', '#8e1512', '#d98420']
  const W = 0.29, H = 0.19
  const spines = picture(1080, 704, (c, w, h) => {
    const k = w / TITLES.length
    TITLES.forEach((title, i) => {
      c.save(); c.translate(i * k, 0)
      c.fillStyle = '#08080a'; c.fillRect(0, 0, k, h); c.fillStyle = '#101114'; c.fillRect(3, 0, k - 6, h)
      c.fillStyle = TINTS[i]; c.fillRect(5, 130, k - 10, h - 142)
      c.translate(k / 2, 0); c.rotate(Math.PI / 2); c.textBaseline = 'middle'; c.fillStyle = '#fff'
      c.font = '700 26px Segoe UI'; c.fillText('PS2', 36, 0); c.font = '600 34px Segoe UI'; c.fillText(title, 152, 0, h - 190)
      c.restore()
    })
  })
  box(cds, W, H, 0.135, '#0d0d10', -0.62, 0, 0.13, { ...PLASTIC, r: 0.002 })
  const row = new THREE.MeshStandardMaterial({ map: spines, roughness: 0.35, emissive: '#fff', emissiveMap: spines, emissiveIntensity: 0.3 }); row.userData.color = true
  flat(cds, W, H, row, -0.62, H / 2, 0.1985)

  const zip = group(-0.36, 0, 0.13, cds); zip.rotation.x = -0.2
  box(zip, 0.15, 0.205, 0.05, '#1b1d24', 0, 0, 0, { r: 0.018, roughness: 0.6 })
  flat(zip, 0.134, 0.188, print('/art/cdcase.jpg', { roughness: 0.55 }), 0, 0.1025, 0.0262)

  // pages lean back against the book's own stand, opening towards you
  const open = group(-0.005, 0.012, 0.2, cds); open.rotation.x = -0.72
  const PAGE = 0.235
  for (const side of [-1, 1]) {
    const half = group(0, 0, 0, open); half.rotation.y = -side * 0.12
    box(half, PAGE + 0.012, PAGE + 0.012, 0.012, '#1a1b1f', side * (PAGE + 0.012) / 2, -0.006, -0.008, { r: 0.006 })
    const page = flat(half, PAGE, PAGE, print('/art/discs.jpg', { roughness: 0.3 }), side * (PAGE / 2 + 0.003), PAGE / 2, 0.0005)
    const uv = page.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (side > 0 ? 0.5 : 0))
  }
  box(cds, 0.3, 0.1, 0.05, '#141519', -0.005, 0, 0.055)

  const book = group(0.4, 0, 0.13, cds); book.rotation.x = -0.2
  const B = 0.175, R = 0.032, shape = new THREE.Shape() // square at the spine, round at the zip
  shape.moveTo(-B / 2, 0); shape.lineTo(B / 2 - R, 0); shape.absarc(B / 2 - R, R, R, -Math.PI / 2, 0); shape.absarc(B / 2 - R, B - R, R, 0, Math.PI / 2); shape.lineTo(-B / 2, B); shape.closePath()
  add(book, new THREE.ExtrudeGeometry(shape, { depth: 0.045, bevelEnabled: false, curveSegments: 10 }), mat('#1c1c1f'), 0, 0, -0.0225)
  const front = new THREE.ShapeGeometry(shape, 10), fp = front.attributes.position
  for (let i = 0; i < fp.count; i++) front.attributes.uv.setXY(i, fp.getX(i) / B + 0.5, fp.getY(i) / B)
  add(book, front, print('/art/cdbook.jpg', { roughness: 0.8 }), 0, 0, 0.0232).castShadow = false

  const pile = group(0.63, 0, 0.13, cds)
  cyl(pile, 0.068, 0.068, 0.01, '#141416', 0, 0, 0, PLASTIC); cyl(pile, 0.06, 0.06, 0.075, '#b9bcc4', 0, 0.01, 0, { metalness: 0.7, roughness: 0.3 }); cyl(pile, 0.0035, 0.0035, 0.03, '#141416', 0, 0.085, 0, PLASTIC)
  const topDisc = flat(pile, 0.12, 0.12, print('/art/disc-top.png', { transparent: true, roughness: 0.3 }), 0, 0.0862, 0); topDisc.rotation.x = -Math.PI / 2
}

// ---------- clothes rail (between the bed and the wardrobe) ----------
{
  const rail = group(1.98, 0, 1.78); rail.rotation.y = 0.42; fixed.push(rail); blob(1.98, 1.78, 1.0, 0.6)
  const BLACK_STEEL = { metalness: 0.6, roughness: 0.42 }, TOP = 1.72, LEN = 0.92
  const bar = (r, l, x, y, z, axis) => { const m = add(rail, new THREE.CylinderGeometry(r, r, l, 16), mat('#17181a', BLACK_STEEL), x, y, z); if (axis) m.rotation[axis] = Math.PI / 2; return m }
  bar(0.013, LEN + 0.08, 0, TOP, 0, 'z')
  for (const x of [-0.12, 0.325]) { bar(0.013, TOP - 0.04, x, TOP / 2 + 0.02, 0); bar(0.013, 0.46, x, 0.035, 0, 'x') }
  bar(0.01, 0.445, 0.1025, 0.2, 0, 'z')

  // garments hang square to the rail: their own x runs across the shoulders, and they face -x
  const hanger = x => {
    const g = group(x, TOP - 0.115, 0, rail); g.rotation.y = -Math.PI / 2 + Math.sin(x * 31) * 0.09
    const hook = add(g, new THREE.TorusGeometry(0.02, 0.0024, 8, 24, Math.PI * 1.35), mat('#b9bcc2', METAL), 0, 0.108, 0); hook.rotation.z = -0.5
    add(g, new THREE.CylinderGeometry(0.0024, 0.0024, 0.09, 8), mat('#b9bcc2', METAL), 0, 0.045, 0)
    const arms = new THREE.CatmullRomCurve3([[-0.2, -0.075, 0], [-0.1, -0.03, 0], [0, 0.004, 0], [0.1, -0.03, 0], [0.2, -0.075, 0]].map(q => new THREE.Vector3(...q)))
    add(g, new THREE.TubeGeometry(arms, 24, 0.008, 8), mat('#6a4130', { roughness: 0.5 })); return g
  }
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k) }
  // wraps a flat grid into a closed tube of cloth: fn(angle, 0 at the top to 1 at the hem) gives the point
  const tube = (p, nx, ny, m, fn) => {
    const g = new THREE.PlaneGeometry(1, 1, nx, ny), a = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < a.count; i++) { const u = uv.getX(i), k = 1 - uv.getY(i); a.setXYZ(i, ...fn(u * Math.PI * 2, k)); uv.setXY(i, u * 6, k * 8) }
    g.computeVertexNormals()
    const n = g.attributes.normal, w = nx + 1 // the seam where the tube closes must shade as one surface
    for (let y = 0; y <= ny; y++) { const l = y * w, r = l + nx, q = new THREE.Vector3().fromBufferAttribute(n, l).add(new THREE.Vector3().fromBufferAttribute(n, r)).normalize(); n.setXYZ(l, q.x, q.y, q.z); n.setXYZ(r, q.x, q.y, q.z) }
    return add(p, g, m)
  }
  const thobe = (x, color, seed) => {
    const g = hanger(x), L = 1.36, cloth = mat(color, { side: THREE.DoubleSide, roughness: 0.86, ...woven(0.15, 0.17, 0.8) })
    tube(g, 120, 70, cloth, (a, k) => {
      const c = Math.cos(a), s = Math.sin(a), yoke = Math.min(1, k / 0.075), half = 0.055 + 0.165 * yoke ** 0.8 + 0.045 * smooth(0.1, 1, k)
      const drop = smooth(0.06, 0.75, k), fold = Math.sin(a * 9 + seed + k * 1.2) * 0.011 + Math.sin(a * 5 - seed * 2 + k * 2) * 0.012
      const depth = 0.026 + 0.022 * smooth(0, 0.3, k) + 0.012 * drop
      return [Math.sign(c) * Math.abs(c) ** 0.8 * half + c * fold * drop * 0.6, 0.012 - k * L - 0.004 * Math.sin(a * 3 + seed) * k, Math.sign(s) * Math.abs(s) ** 0.75 * depth + s * fold * drop]
    })
    for (const side of [-1, 1]) tube(g, 28, 40, cloth, (a, k) => { // sleeves
      const w = 0.062 - 0.012 * k + Math.sin(k * 21 + seed + side) * 0.003 * smooth(0.2, 0.6, k)
      return [side * (0.182 + 0.09 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2)) + Math.cos(a) * w, -0.055 - k * 0.6 + Math.cos(a) * side * -0.045 * (1 - k), Math.sin(a) * (0.03 + 0.004 * k) + 0.014 * k]
    })
    const collar = add(g, new THREE.CylinderGeometry(0.052, 0.057, 0.036, 32, 1, true), cloth, 0, 0.022, 0); collar.scale.z = 0.62
    box(g, 0.026, 0.33, 0.004, color, 0, -0.325, 0.047, { roughness: 0.86, r: 0.0015 }).rotation.x = -0.035 // placket
    for (let i = 0; i < 4; i++) { const b = add(g, new THREE.CylinderGeometry(0.0045, 0.0045, 0.003, 12), mat('#f3efe6', { roughness: 0.3 }), 0, -0.045 - i * 0.078, 0.05 + i * 0.0025); b.rotation.x = Math.PI / 2 }
    box(g, 0.082, 0.1, 0.003, color, 0.085, -0.31, 0.049, { roughness: 0.86, r: 0.001 }) // chest pocket
  }
  ;[[-0.2, '#f6f4ef'], [-0.04, '#e9e0cf'], [0.11, '#f3f3f4'], [0.26, '#8d9299'], [0.39, '#4a4038']].forEach(([x, c], i) => thobe(x, c, i * 1.9 + 0.6))

  // shemagh folded over the first hanger, one side hanging lower
  const check = picture(512, 1024, (c, w, h) => {
    c.fillStyle = '#f4efe9'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3262b'
    for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) if ((x + y) % 2) { c.fillRect(x * 16, y * 16, 13, 13); c.fillRect(x * 16 + 11, y * 16 + 11, 5, 5) }
    c.fillStyle = '#f4efe9'; c.fillRect(0, h - 26, w, 8); c.fillRect(0, 18, w, 8)
  })
  const h = hanger(-0.36), cloth = mat('#ffffff', { map: check, side: THREE.DoubleSide, roughness: 0.92, ...woven(0.42, 1.22) }), LONG = 0.72, BACK = 0.5
  sheet(h, 0.42, LONG + BACK, 60, 90, q => {
    const reach = 1 - 0.62 * Math.min(1, Math.abs(q.x) / 0.21) // folded into a triangle, so the middle hangs lowest
    const s = (q.y + (LONG + BACK) / 2 - BACK) * reach, front = s > 0 // s = distance from the fold; the front falls lower
    const x = q.x * (1 - 0.12 * smooth(0, 0.5, Math.abs(s))), top = 0.012 - Math.abs(x) * 0.36, r = 0.014, fold = Math.sin(q.x * 58 + (front ? 0 : 2)) * 0.011 * smooth(0.02, 0.35, Math.abs(s))
    const bend = Math.min(1, Math.abs(s) / 0.03) * Math.PI / 2
    q.set(x, top - Math.max(0, Math.abs(s) - 0.03) - (1 - Math.cos(bend)) * r + r * 0.4 + (front ? x * 0.12 : 0) * smooth(0.1, 0.6, Math.abs(s)), (front ? 1 : -1) * Math.sin(bend) * r * 1.3 + fold)
  }, cloth, 0, 0, 0)
}

// ---------- places the camera can go ----------
// size = what must fit in view; the distance is worked out from the window shape
const v = (x, y, z) => new THREE.Vector3(x, y, z)
const STOPS = {
  room: { name: 'Room', eye: v(-0.95, 1.6, 1.95), text: '' }, // standing just inside the door
  pc: { name: 'PC', look: v(-0.75, 1.1, -1.953), dir: v(0, 0, 1), size: [0.76, 0.6], text: '', obj: [desk, chair] },
  tv: { name: 'TV + PS2', short: 'TV', wide: ' + PS2', look: v(-2.1, 0.52, 0.35), dir: v(1, 0.24, 0.05), size: [1.8, 1.32], phone: { size: [1.72, 1.22], look: v(-2.1, 0.56, 0.35) }, obj: [tvSide], text: 'The old TV corner. Open the PS2, or pick a case to see a project.' },
  project: { parent: 'tv', look: v(-1.95, 0.76, 0.25), dir: v(1, 0.16, -0.04), size: [1.5, 0.82], phone: { size: [1.6, 0.78], look: v(-2.1, 0.8, 0.35) } },
  scarf: { name: 'Al Qadsiah scarf', hidden: true, look: v(0.0, 1.04, -2.05), dir: v(0.3, 0.2, 1), size: [0.62, 0.66], title: 'Al Qadsiah', text: 'The Khobar club, since 1967.' },
  medal: { parent: 'medals', look: v(-1.93, 1.6, -2.2), dir: v(0.1, 0.02, 1), size: [0.24, 0.3] },
  ps2: { parent: 'tv', look: v(-2.02, 0.64, 0.49), dir: v(1, 0.5, 0), size: [0.55, 0.46] },
  record: { parent: 'wardrobe', look: v(1.95, 1.26, 0.15), dir: v(-1, 0.14, 0), size: [1.35, 2.0], phone: { size: [0.92, 1.22], look: v(1.95, 1.52, 0.15) } },
  medals: { name: 'Medals', look: v(-1.93, 1.66, -2.2), dir: v(0.1, 0, 1), size: [1.05, 0.96], phone: { size: [1, 0.62], look: v(-1.93, 1.74, -2.2) }, obj: [medals], text: 'Powerlifting medals and hackathon badges. Pick one to see it up close.' },
  homelab: { name: 'Homelab', look: v(-2.27, 0.68, -1.52), dir: v(0.75, 0.16, 0.66), size: [1.3, 1.35], phone: { size: [0.86, 0.8], look: v(-2.06, 0.94, -1.72) }, obj: [rack] },
  wardrobe: { name: 'Wardrobe', look: v(1.95, 1.52, 0.15), dir: v(-1, 0.08, 0), size: [1.35, 1.45], phone: { size: [0.92, 1.3], look: v(1.95, 1.48, 0.15) }, obj: [ward], text: 'Six records I keep coming back to. Pick one to play it.' },
}
for (const [k, s] of Object.entries(STOPS)) s.obj?.forEach(o => { o.userData.stop = k; o.userData.glow = true })
let at = 'room'
const FOV = 40 // for the close-up places; standing in the room uses a wider, more natural view
const view = { pos: v(0, 0, 0), look: v(0, 0, 0), fov: FOV }
const AHEAD = { yaw: 0.2, pitch: -0.16 }, facing = { ...AHEAD }, turnTo = { ...AHEAD } // where you are looking, and where you are turning to
const direction = ({ yaw, pitch }) => v(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch))
const turn = (yaw, pitch) => { turnTo.yaw += yaw; turnTo.pitch = THREE.MathUtils.clamp(turnTo.pitch + pitch, -1, 0.7) }
const TRAVEL = 1.4 // seconds to cross the room
function pose(key) {
  const s = STOPS[key], t = Math.tan(THREE.MathUtils.degToRad(FOV / 2)), phone = camera.aspect < 0.8
  if (s.eye) return { pos: s.eye, look: s.eye.clone().add(direction(facing)), fov: phone ? 78 : 64 }
  const dir = s.dir.clone().normalize()
  if (phone && key !== 'pc') return phonePose({ ...s, ...s.phone }, dir)
  const dist = Math.max(s.size[1] / 2 / t, s.size[0] / 2 / (t * camera.aspect))
  return { pos: s.look.clone().addScaledVector(dir, dist), look: s.look, fov: FOV }
}
// On a phone the panels stack over the picture, so the subject is fitted into the space they really leave free.
// (On an upright tablet the music player is at the top, beside the language button, and takes nothing away.)
const PHONE_FOV = 58 // wider than on a desktop: the room is not deep enough to step back any further
function phonePose({ look, size }, dir) {
  const top = $('lang').getBoundingClientRect().bottom + 8, card = $('card')
  const bottom = Math.min(...['dock', 'caption', 'music'].filter(id => !$(id).hidden).map(id => $(id).getBoundingClientRect().top).filter(y => y > innerHeight / 2), card.classList.contains('on') ? card.offsetTop : Infinity) - 8
  const t = Math.tan(THREE.MathUtils.degToRad(PHONE_FOV / 2)), free = Math.max(bottom - top, 80) / innerHeight
  const dist = Math.min(Math.max(size[1] / 2 / (t * free), size[0] / 2 / (t * camera.aspect)), 3.2) // any further and you would be inside the opposite wall or furniture
  const below = (0.5 - (top + bottom) / 2 / innerHeight) * 2 * t * dist // how far the free space sits above the middle of the screen
  const up = v(0, 1, 0).addScaledVector(dir, -dir.y).normalize() // you look down a little; lowering the camera instead would put it in the bed
  return { pos: look.clone().addScaledVector(dir, dist), look: look.clone().addScaledVector(up, -below), fov: PHONE_FOV }
}
let travelling = false
function fly(key, duration) {
  const p = pose(key); travelling = true
  gsap.to(view.pos, { ...xyz(p.pos), duration, ease: 'power3.inOut', overwrite: true, onUpdate: viewMoved })
  gsap.to(view, { fov: p.fov, duration, ease: 'power3.inOut', overwrite: true, onUpdate: viewMoved })
  gsap.to(view.look, { ...xyz(p.look), duration, ease: 'power3.inOut', overwrite: true, onUpdate: viewMoved, onComplete: () => { if (key === 'pc' && at === 'pc') openPC(true); travelling = false; land() } })
}
const xyz = p => ({ x: p.x, y: p.y, z: p.z })
function move(key, show) { // show() fills the card, if this place opens with one
  const from = at, before = STOPS[at].parent ?? at, after = STOPS[key].parent ?? key
  if (key !== at) document.body.classList.add('moving') // hides the hint and the card, which are filled and measured now but belong to the end of the trip
  at = key
  if (key !== 'project') closeProject()
  if (key !== 'project') hideCard()
  if (key === 'room') { Object.assign(facing, AHEAD); Object.assign(turnTo, AHEAD) }
  if (before !== after) {
    if (ps2Open && after !== 'tv') togglePS2(false, false)
    openPC(false)
    gsap.to(chair.position, { x: key === 'pc' ? 0.6 : -0.45, duration: 1 * still, ease: 'power2.inOut', overwrite: true })
    setDoors(after === 'wardrobe')
  }
  hover(null)
  caption(); if (key === 'homelab') showHomelab(); else show?.()
  trip = { left: trip && before === after ? trip.left : before, entered: before !== after || trip?.entered, focus: document.activeElement }
  if (key === 'scarf') last = scarf
  else if (before !== after && key === after) last = null // a new place starts from its beginning
  fly(key, TRAVEL * still * (before === after ? 0.7 : 1))
}
// The camera has arrived and what the hint talks about is in view: show it, say it, and bring the keyboard along.
// A resize on the way starts a new flight, so this is asked at the end of every flight and answers once per trip.
let trip = null, last = null // the trip under way, and the thing last opened, to come back to
function land() {
  if (!trip || travelling || rising) return
  const { left, entered, focus } = trip; trip = null
  document.body.classList.remove('moving')
  if (at === 'medals' && entered) medals.children.forEach((m, i) => swing(m, 0.04, i * 0.05))
  say()
  const now = document.activeElement
  if (now !== document.body && (now !== focus || now.closest('#card, #caption, #things') && seen(now))) return // the visitor has moved on, or is already in the right place
  const things = [...$('things').children], place = k => document.querySelector(`#dock [data-k=${k}]`)
  const to = $('card').classList.contains('on') ? $('card').querySelector('.close') : !keys ? null
    : at === 'pc' ? folders.first()
    : at === 'room' ? place(left) ?? things[0]
    : things.find(b => b.thing === last) ?? (last === ps2 && at === 'tv' ? null : things[0]) ?? $('actions').querySelector(':scope > button') ?? place('room')
  to?.focus({ preventScroll: true })
}
const seen = el => !el.closest('[inert]') && el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible'
let keys = false // whether the visitor is using the keyboard; with a mouse or a finger there is nothing to bring along
addEventListener('keydown', () => { keys = true }, true); addEventListener('pointerdown', () => { keys = false }, true)
function keepFocus(change) { // the pressed button is drawn again by its own press, so its new copy takes the focus
  const label = b => b.ariaLabel ?? b.textContent, old = document.activeElement, name = label(old)
  change()
  if (!old.isConnected || !seen(old)) [...document.querySelectorAll('#card button, #bottom button')].find(b => label(b) === name && seen(b))?.focus({ preventScroll: true })
}
function say() { // for screen readers, once it is true
  const { name } = STOPS[STOPS[at].parent ?? at]
  $('said').textContent = $('card').classList.contains('on') ? $('card').getAttribute('aria-label') : [t(name), ...$('caption').hidden ? [] : [...$('text').childNodes].map(n => n.textContent.trim())].filter(Boolean).join('. ')
}

// ---------- interface ----------
// Everything here that can be pressed in the picture also has a named button. The row shows itself when the keyboard reaches it,
// and the button outlines the thing it stands for.
const spinDisc = () => { gsap.killTweensOf(discSpin.rotation); if (reduced) { discSpin.rotation.z -= 1; invalidate() } else spinSpeed = -9 }
const THINGS = {
  room: () => [[t('Al Qadsiah scarf'), scarf, () => move('scarf')]],
  tv: () => Object.values(PROJECTS).map(p => [t(p.name), p.case]),
  ps2: () => [[t('Spin the disc'), disc, spinDisc]],
  medals: () => MEDALS.map((m, i) => [t(m.name), medals.children[i]]),
  wardrobe: () => RECORDS.map((r, i) => [r.song, r.stand, , picked === i]),
}
THINGS.record = THINGS.wardrobe
function buildThings() {
  const list = THINGS[at]?.() ?? []
  $('things').hidden = !list.length
  $('things').replaceChildren(...list.map(([name, thing, act = thing.userData.act, on]) => {
    const b = document.createElement('button'); b.textContent = name; b.dir = 'auto'; b.thing = thing
    if (on !== undefined) b.setAttribute('aria-pressed', on)
    b.onclick = () => keepFocus(act); b.onfocus = () => hover(thing); b.onblur = () => hover(null)
    return b
  }))
}
function buildDock() {
  $('dock').replaceChildren(...Object.entries(STOPS).filter(([, s]) => s.name && !s.hidden).map(([k, s]) => {
    const b = document.createElement('button')
    render(b, html`${t(s.short ?? s.name)}${s.wide && !rtl() && html`<span class="wide">${s.wide}</span>`}`); b.dataset.k = k; b.onclick = () => (k === 'tv' && ps2Open ? togglePS2(false) : move(k)); return b
  }))
}
function caption(content) {
  const s = STOPS[at], place = s.parent ?? at
  document.querySelectorAll('#dock button').forEach(b => b.setAttribute('aria-current', b.dataset.k === place))
  const rec = place === 'wardrobe' && picked !== null ? RECORDS[picked] : null
  if (rec) content = html`<b><bdi>${rec.song}</bdi></b><br><bdi>${t(rec.by)}</bdi>`
  const text = content ?? (ps2Open ? html`<bdi>«عائلة جاي»</bdi> ${t('Drag the disc to spin it.')}` : s.text && html`${s.title && html`<b>${t(s.title)}</b><br>`}${t(s.text)}`)
  $('caption').hidden = !text
  render($('text'), text || html``); $('caption').classList.toggle('playing', !!rec)
  $('actions').replaceChildren()
  const action = (name, fn) => { const b = document.createElement('button'); b.textContent = t(name); b.onclick = fn; $('actions').append(b) }
  if (at === 'medal') action('All medals', () => move('medals'))
  if (at === 'project') $('caption').hidden = true
  if (rec) {
    const a = document.createElement('a'); a.href = `https://open.spotify.com/track/${rec.id}`; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = t('Open in Spotify'); $('actions').append(a)
    action('Put it back', () => pickRecord(null))
  }
  buildThings()
  if (place === 'tv') action(ps2Open ? 'Put it back and turn on the TV' : 'Open the PS2', () => togglePS2())
}
addEventListener('keydown', e => {
  const arrow = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[e.key]
  if (arrow && at === 'room') { e.preventDefault(); return turn(...arrow) }
  if (arrow?.[0] && at === 'medal') { e.preventDefault(); return stepMedal(Math.sign(arrow[0])) }
  if (e.key === 'Escape') {
    if (at === 'pc' && folders.open) return folders.close() // one step back: the file, then the folder
    if (ps2Open) return togglePS2(false)
    move(STOPS[at].parent ?? 'room')
  }
  const k = Object.keys(STOPS).filter(k => STOPS[k].name && !STOPS[k].hidden)[e.key - 1]
  if (k && !e.ctrlKey && !e.metaKey && !e.altKey) k === 'tv' && ps2Open ? togglePS2(false) : move(k)
})

// ---------- the PC screen ----------
// a small browser showing the portfolio; the address opens the real page
render($('pc'), html`<div class="browser"><button disabled>&#8249;</button><a href="${PORTFOLIO}" target="_blank" rel="noopener noreferrer"><b dir="ltr">fhdbssam.com</b><span></span></a></div><div id="page"><div id="desk"></div></div>`)
const pcBack = $('pc').querySelector('button')
const folders = mountFolders($('desk'), name => { pcBack.disabled = !name })
pcBack.onclick = () => folders.close()
function openPC(on) {
  const pc = $('pc'), was = pc.classList.contains('on')
  pc.classList.toggle('on', on)
  if (on) placePC()
  else if (was) { folders.reset(); paintDesktop() }
}
function designPC() { // the monitor's own layout, unscaled
  Object.assign($('pc').style, { left: 0, top: 0, width: DESK.w + 'px', height: DESK.h + 'px', transform: 'none' }); $('pc').classList.remove('full')
}
function placePC() {
  const p = [[-SW / 2, SH / 2], [SW / 2, -SH / 2]].map(([x, y]) => screen.localToWorld(v(x, y, 0)).project(camera))
  const l = (p[0].x + 1) / 2 * innerWidth, r = (p[1].x + 1) / 2 * innerWidth, t = (1 - p[0].y) / 2 * innerHeight, b = (1 - p[1].y) / 2 * innerHeight
  designPC()
  if (r - l >= 560) $('pc').style.transform = `translate(${l}px, ${t}px) scale(${(r - l) / DESK.w}, ${(b - t) / DESK.h})`
  else { // small screens: a full sheet instead
    const top = 72, below = $('music').hidden ? 92 : 190
    Object.assign($('pc').style, { left: '12px', top: top + 'px', width: innerWidth - 24 + 'px', height: innerHeight - below - top + 'px' }); $('pc').classList.add('full')
  }
}
// Paints the monitor from the live page itself: every position, font and colour is measured, never repeated here,
// so the picture and the page that takes over from it cannot drift apart.
function paintDesktop() {
  if ($('pc').classList.contains('on')) return // repainted when the PC closes
  designPC(); folders.settle()
  const pc = $('pc'), c = desktopArt.image.getContext('2d'), { w, h } = DESK, origin = pc.getBoundingClientRect()
  const place = el => { const q = el.getBoundingClientRect(); return [q.left - origin.left, q.top - origin.top, q.width, q.height] }
  const fill = (el, style = getComputedStyle(el).backgroundColor, [x, y, a, b] = place(el)) => { c.fillStyle = style; c.beginPath(); c.roundRect(x, y, a, b, Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, b / 2)); c.fill() }
  c.setTransform(2, 0, 0, 2, 0, 0)
  c.fillStyle = getComputedStyle(pc).backgroundColor; c.fillRect(0, 0, w, h)
  const bar = pc.querySelector('.browser'), [, , , barH] = place(bar); fill(bar); c.fillStyle = getComputedStyle(bar).borderBottomColor; c.fillRect(0, barH - 1, w, 1)
  fill(pc.querySelector('.browser a'))
  for (const art of pc.querySelectorAll('.folder .art')) {
    const [x, y] = place(art), part = name => art.querySelector(name), own = el => [x + el.offsetLeft, y + el.offsetTop, el.offsetWidth, el.offsetHeight], folder = !!part('.front')
    if (folder) { fill(part('.tab')); fill(part('.back')) }
    for (const el of art.querySelectorAll('.paper')) {
      const [px, py, pw, ph] = own(el); c.save(); c.translate(px + pw / 2, py + ph / 2); c.rotate(parseFloat(getComputedStyle(el).rotate) * Math.PI / 180 || 0)
      fill(el, undefined, [-pw / 2, -ph / 2, pw, ph]); c.strokeStyle = getComputedStyle(el).borderTopColor; c.lineWidth = 1; c.stroke(); c.restore()
    }
    if (!folder) { art.querySelectorAll('.line').forEach(el => fill(el)); continue } // the CV
    const front = part('.front'), [, fy, , fh] = own(front), shine = c.createLinearGradient(0, fy, 0, fy + fh * 0.4)
    shine.addColorStop(0, '#ffffff30'); shine.addColorStop(1, '#ffffff00'); fill(front, undefined, own(front)); fill(front, shine, own(front))
  }
  const words = document.createTreeWalker(pc, NodeFilter.SHOW_TEXT), range = document.createRange()
  for (let n; (n = words.nextNode());) {
    const el = n.parentElement, s = getComputedStyle(el); if (!n.data.trim() || el.closest('ul, .sheet')) continue
    range.selectNodeContents(n); const q = range.getBoundingClientRect()
    c.save(); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.fillStyle = s.color; c.globalAlpha = +s.opacity; c.direction = s.direction; c.textAlign = 'left'; c.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing
    const m = c.measureText(n.data), up = m.fontBoundingBoxAscent
    c.translate(q.left - origin.left, q.top - origin.top + (q.height - up - m.fontBoundingBoxDescent) / 2 + up)
    if (s.scale.startsWith('-1')) { c.translate(q.width, 0); c.scale(-1, 1) } // arrows mirrored for Arabic
    c.fillText(n.data.trim(), 0, 0); c.restore()
  }
  repaint(desktopArt)
}

// ---------- pointer ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), drift = new THREE.Vector2()
let hot = null, down = null, pointer = null
function hit(e) {
  mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2)
  ray.setFromCamera(mouse, camera)
  const place = STOPS[at].parent ?? at
  let o = ray.intersectObjects(scene.children)[0]?.object, thing = null
  for (; o; o = o.parent) {
    if ((o.userData.act || o.userData.drag) && !thing) thing = o
    if (o.userData.stop) return o.userData.stop === place ? thing : o
  }
  return null
}
function hover(o, e) {
  if (hot !== o) {
    post.outline(o?.userData.glow ? o : null); hot = o; invalidate()
    document.querySelectorAll('#dock button').forEach(b => b.classList.toggle('hot', !!o && b.dataset.k === o.userData.stop))
    $('room').style.cursor = o ? 'pointer' : ''
  }
  $('tip').style.opacity = o && e ? 1 : 0
  if (o && e) {
    $('tip').textContent = t(o.userData.stop ? STOPS[o.userData.stop].name : o.userData.tip)
    $('tip').style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - 160)}px, ${e.clientY + 16}px)`
  }
}
const cv = $('room')
cv.onpointerdown = e => { const o = hit(e); down = { x: e.clientX, y: e.clientY, last: e.clientX, y1: e.clientY, o, spin: ps2Open && o?.userData.drag, look: at === 'room' }; cv.setPointerCapture(e.pointerId) }
cv.onpointermove = e => {
  if (e.pointerType === 'mouse') drift.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5)
  if (down?.spin) {
    gsap.killTweensOf(discSpin.rotation)
    const d = (e.clientX - down.last) * 0.012; down.last = e.clientX
    discSpin.rotation.z -= d; spinSpeed = -d * 60; return
  }
  if (down?.look) { // drag the view, like street view
    if (hot) hover(null)
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(view.fov / 2)) / innerHeight
    turn((down.last - e.clientX) * k, (e.clientY - down.y1) * k); down.last = e.clientX; down.y1 = e.clientY; return
  }
  if (e.pointerType === 'mouse') pointer = e // looked up once per frame, not once per event
}
cv.onpointerup = e => {
  const d = down; down = null
  if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return
  const o = d.o; if (!o) return
  o.userData.stop ? move(o.userData.stop) : o.userData.act?.()
}
cv.onpointercancel = () => { down = null }
cv.onpointerleave = () => { pointer = null; hover(null) }

// ---------- tilting a phone ----------
// Turning the phone in your hand turns the view a little, like looking through a window. It is measured from how the
// phone was first held; past the limit that resting position follows, so any way of holding it works.
const LEAN = 0.35, zee = new THREE.Vector3(0, 0, 1), held = new THREE.Quaternion(), turned = new THREE.Quaternion(), upright = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), euler = new THREE.Euler()
let rest = null, leaning = false
function onTilt({ alpha, beta, gamma }) {
  if (alpha === null || beta === null || gamma === null) return // no motion sensor
  const rad = THREE.MathUtils.degToRad
  held.setFromEuler(euler.set(rad(beta), rad(alpha), -rad(gamma), 'YXZ')).multiply(upright).multiply(turned.setFromAxisAngle(zee, -rad(window.screen.orientation?.angle ?? 0)))
  rest ??= held.clone()
  const angle = rest.angleTo(held); if (angle > LEAN) rest.slerp(held, 1 - LEAN / angle)
  turned.copy(rest).invert().multiply(held)
  const x = -turned.y / LEAN, y = -turned.x / LEAN // half angles, so both stay within half a unit, like the mouse
  if (Math.hypot(x - drift.x, y - drift.y) > 0.006) { drift.set(x, y); leaning = true } // smaller than this is sensor noise
}
const follow = () => { addEventListener('deviceorientation', onTilt); window.screen.orientation?.addEventListener('change', () => { rest = null }) }
if (!reduced && window.isSecureContext && 'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
  if (!DeviceOrientationEvent.requestPermission) follow()
  else { // iPhones ask first, and only after a tap
    $('tilt').hidden = false
    $('tilt').onclick = async () => { const answer = await DeviceOrientationEvent.requestPermission(); $('tilt').hidden = true; if (answer === 'granted') follow() }
  }
}

// ---------- loop ----------
function resize() {
  if (!innerWidth || !innerHeight) return // a page opened in the background has no size yet; it gets one when it is shown
  renderer.setSize(innerWidth, innerHeight, false); post.resize()
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix()
  fly(at, 0.001); invalidate()
}
addEventListener('resize', resize)
const soft = new THREE.Vector2(), side = v(0, 0, 0), aim = v(0, 0, 0)
let drawn = 0, lastTV = 0, lastBlink = 0, prev = 0, wasLive = false, frames = [] // recent frame times while moving
function loop(now) {
  const gap = now - prev, dt = Math.min(gap / 1000, 0.05); prev = now
  const tweens = gsap.globalTimeline.getChildren(true, true, false).filter(t => t.isActive())
  const flying = tweens.some(t => t.targets().includes(view.pos)), things = tweens.some(t => !t.targets().some(o => o === view.pos || o === view.look || o === view))
  if (pointer && !flying) { const e = pointer; pointer = null; hover(hit(e), e) }
  // the view drifts slightly with the mouse, except at the PC where the screen must line up
  const looking = leaning && at === 'room' // standing in the room, tilting turns your head instead of moving you
  const k = reduced || at === 'pc' ? 0 : looking ? 0.5 : 0.09 * view.pos.distanceTo(view.look)
  const drifting = Math.abs(drift.x * k - soft.x) + Math.abs(drift.y * k - soft.y) > 0.0008
  const turning = at === 'room' && !flying && Math.abs(turnTo.yaw - facing.yaw) + Math.abs(turnTo.pitch - facing.pitch) > 0.0004
  if (tvMode === 'static' && now - lastTV > 50) { lastTV = now; drawTV(now) }
  // the programme runs at 30 frames a second, and only while you are at the TV
  if (tvMode === 'on' && tvProject && at === 'project' && !reduced && now - lastTV > 32) { lastTV = now; drawTV(now) }
  const turntable = spinning && (STOPS[at].parent ?? at) === 'wardrobe' // music plays on elsewhere, but only here is the record in view
  if (at === 'homelab' && !reduced && now - lastBlink > 170) { lastBlink = now; blink() }
  const live = turning || flying || things || drifting || !!down?.spin || (ps2Open && Math.abs(spinSpeed) > 0.02) || turntable
  if (!live && !wasLive && !dirty) return // wasLive draws the final frame of a movement
  if (live && wasLive && !document.hidden && gap < 250) tuneSharpness(gap); else frames.length = 0 // a paused or background tab says nothing about speed
  if (things || down?.spin) dirtyShadows = true // camera moves and spinning records do not change shadows
  wasLive = live; dirty = false
  const ratio = live || at === 'project' ? sharp : REST // movement hides fine detail, so spend the pixels when it stops
  if (ratio !== renderer.getPixelRatio()) { renderer.setPixelRatio(ratio); post.resize() }
  soft.x += (drift.x * k - soft.x) * Math.min(1, dt * 4); soft.y += (drift.y * k - soft.y) * Math.min(1, dt * 4)
  if (turning) {
    const k = reduced ? 1 : 1 - Math.exp(-14 * dt)
    facing.yaw += (turnTo.yaw - facing.yaw) * k; facing.pitch += (turnTo.pitch - facing.pitch) * k
    view.look.copy(view.pos).add(direction(facing))
  }
  if (camera.fov !== view.fov) { camera.fov = view.fov; camera.updateProjectionMatrix() }
  camera.position.copy(view.pos); camera.lookAt(view.look)
  side.set(1, 0, 0).applyQuaternion(camera.quaternion)
  if (looking) camera.lookAt(aim.copy(view.look).addScaledVector(side, soft.x).addScaledVector(camera.up, -soft.y))
  else { camera.position.addScaledVector(side, soft.x); camera.position.y -= soft.y; camera.lookAt(view.look) }
  camera.updateMatrixWorld()
  if ($('pc').classList.contains('on')) placePC()
  if (!down?.spin && ps2Open) { discSpin.rotation.z += spinSpeed * dt; spinSpeed *= Math.exp(-1.6 * dt) }
  if (turntable && picked !== null && !reduced) { platter.rotation.y -= dt * 3.5; RECORDS[picked].vinyl.rotation.y -= dt * 3.5 }
  renderer.shadowMap.needsUpdate = dirtyShadows; dirtyShadows = false
  post.render(scene, camera); drawn++
  if (!renderer.getContext().isContextLost()) opened()
}
// Dynamic resolution: if half a second of movement averages under 50 frames a second, draw fewer pixels.
function tuneSharpness(gap) {
  if (frames.push(gap) < 30) return
  const average = frames.reduce((a, b) => a + b) / frames.length; frames.length = 0
  if (average > 20 && sharp > 1) sharp = Math.max(1, sharp - 0.25)
}
// every label, for the first time and again when the language changes
function relabel() {
  document.title = t("Fahad's room")
  $('room').setAttribute('aria-label', t("3D model of Fahad's childhood room. Use the buttons below to move around it."))
  $('pc').setAttribute('aria-label', t('PC screen')); $('dock').setAttribute('aria-label', t('Places in the room')); $('things').setAttribute('aria-label', t('Things to open here')); $('music').setAttribute('aria-label', t('Music'))
  $('tilt').textContent = t('Tilt to look')
  $('stop').textContent = t('Stop'); $('stop').setAttribute('aria-label', t('Stop the music'))
  pcBack.setAttribute('aria-label', t('Close folder')); render($('pc').querySelector('a span'), html`${t('Open portfolio')} <i class="out">&#8599;</i>`)
  buildDock(); caption()
}
const repaintDesktop = () => { paintDesktop(); document.fonts.ready.then(paintDesktop) } // again when its letters have arrived
relabel(); repaintDesktop(); languageButton($('lang'))
onLanguage(() => {
  relabel()
  if (openProject) showProject(); else if (at === 'medal') showMedal(); else if (at === 'homelab') showHomelab()
  repaintDesktop(); paintRack()
  SCREENS.farq = screens.farq(t, rtl()); drawTV()
  fly(at, 0.3 * still) // the panels changed size
})
resize()
{ const p = pose('room'); view.pos.copy(p.pos); view.look.copy(p.look); view.fov = p.fov }
caption()
// compile every material first, so nothing stutters the first time it comes into view
renderer.setRenderTarget(post.target)
fixed.push(ch, bench, arm, shoes, cds, rack); fixed.forEach(join)
const compiled = renderer.compileAsync(scene, camera), loaded = new Promise(done => { surfaces.onLoad = done })
let ready = false
const lost = () => renderer.getContext().isContextLost()
Promise.all([compiled, loaded]).then(() => { ready = true; if (!lost()) captureRoom(); prev = performance.now(); renderer.setAnimationLoop(loop) }).catch(error => { console.error(error); stuck() })
// A browser short of memory can take the graphics away. If it gives them back they are empty: three.js uploads its textures and models
// again by itself, and what the room rendered for itself (reflections, shadows, the picture on screen) is redone here. Some phones never
// give them back, so there is always a way to try again, and that try is a lighter room.
cv.addEventListener('webglcontextlost', () => { struggled(); stuck() })
cv.addEventListener('webglcontextrestored', () => { waiting(); if (ready) captureRoom() })
// Coming back to the page: phones may have dropped the picture while it was away, so it is drawn again
addEventListener('pageshow', e => { if (e.persisted && lost()) location.reload(); else invalidate(true) })
document.addEventListener('visibilitychange', () => { if (!document.hidden) { resize(); invalidate(true) } })
if (import.meta.env.DEV) window.__room = { settle() { gsap.globalTimeline.getChildren().forEach(t => t.progress(1)); invalidate(true); loop(performance.now()) }, move, pickRecord, pickGame, togglePS2, onTilt, drift, post, renderer, facing, view, get sharp() { return sharp }, get frames() { return drawn }, scene, bench, arm, get at() { return at }, get ps2Open() { return ps2Open }, get tv() { return [tvMode, tvProject] }, get record() { return [picked, spinning, !!player] }, info: renderer.info, camera, disc, medals, tvSide, ward, get project() { return openProject } }

// ---------- liquid glass ----------
// Chromium can bend what is behind a panel; other browsers get plain frosted glass.
const bends = !!navigator.userAgentData || /Chrome\//.test(navigator.userAgent)
document.querySelectorAll('.glass').forEach((el, n) => {
  if (!bends) return
  const id = `lens${n}`, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', 0); svg.setAttribute('height', 0); svg.style.position = 'absolute'
  render(svg, html`<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse"><feImage result="map" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="map" scale="90" xChannelSelector="R" yChannelSelector="G"/></filter>`)
  document.body.append(svg)
  const map = svg.querySelector('feImage')
  new ResizeObserver(() => {
    const W = el.offsetWidth, H = el.offsetHeight; if (!W || !H) return
    const k = 0.5, w = Math.ceil(W * k), h = Math.ceil(H * k), R = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 0, H / 2) * k, rim = Math.min(26, H / 2.4) * k
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const x = c.getContext('2d', { willReadFrequently: true }), d = x.createImageData(w, h), rgba = d.data // read straight back below, so it stays off the graphics card
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { // push the backdrop outwards near the rounded edge, like a lens
      const px = i + 0.5 - w / 2, py = j + 0.5 - h / 2, qx = Math.abs(px) - (w / 2 - R), qy = Math.abs(py) - (h / 2 - R)
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy), depth = R - len - Math.min(Math.max(qx, qy), 0)
      let nx = 0, ny = 0; if (len > 0) { nx = ox / len; ny = oy / len } else if (qx > qy) nx = 1; else ny = 1
      const f = Math.max(0, 1 - depth / rim) ** 2, o = (j * w + i) * 4
      rgba[o] = 128 - Math.sign(px) * nx * f * 127; rgba[o + 1] = 128 - Math.sign(py) * ny * f * 127; rgba[o + 2] = 128; rgba[o + 3] = 255
    }
    x.putImageData(d, 0, 0)
    map.setAttribute('href', c.toDataURL()); map.setAttribute('width', W); map.setAttribute('height', H)
    el.style.backdropFilter = `blur(3px) url(#${id}) saturate(1.5) brightness(.62)`
  }).observe(el)
})
