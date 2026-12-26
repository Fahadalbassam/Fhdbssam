// Makes the web versions of every picture both sites show, much lighter than the originals. Runs by itself before dev and build.
// The portfolio gets a small one for folders and thumbnails and a large one for when a file is open, and pictures.json with their shapes,
// so the page can place everything before a single picture has arrived. The room gets one of each, for its walls and shelves.
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { FOLDERS, PROJECTS } from './content.js'
import { MORE } from './more-files.js'
import { WRITE_UPS, picturesOf } from './write-ups.js'
import { TOOLKIT } from './toolkit.js'
import { small, large, logo, forRoom } from './picture-paths.js'

// My photos, certificates and screenshots are not in the repo. Without them, a plain grey picture stands in for each one, so everything still runs and builds.
const mine = existsSync('public/art'), known = JSON.parse(readFileSync('pictures.json', 'utf8'))
const isPrivate = src => /^\/(art\/|disc\.)/.test(src)
for (const dir of ['web', 'web-room']) mkdirSync('public/' + dir, { recursive: true })
const made = statSync('pictures.js').mtimeMs
let standIns = 0
const grey = async (src, out) => {
  const [width, height] = known[src] ?? [800, 600]
  await sharp({ create: { width, height, channels: 3, background: '#d9dce0' } }).webp().toFile(out)
  utimesSync(out, 0, 0) // older than any real picture, so the real one replaces it as soon as it is there
}
const jobs = [], make = (src, to, options, change) => {
  const from = 'public' + src, out = 'public' + to
  if (!mine && isPrivate(src)) { if (!existsSync(out)) { standIns++; jobs.push(() => grey(src, out)) } return }
  if (!existsSync(out) || statSync(out).mtimeMs < Math.max(statSync(from).mtimeMs, made)) jobs.push(async () => { await change(sharp(from, options)).toFile(out + '.part'); renameSync(out + '.part', out) }) // a stopped run never leaves half a picture behind
}

const files = [...FOLDERS, ...MORE].flatMap(([, , files]) => files), shapes = {}
const pictures = new Set([...WRITE_UPS.flatMap(picturesOf), ...files.flatMap(f => [f.img && `/art/files/${f.img}.jpg`, f.pic, f.logo, ...(f.shots ?? []).map(([src]) => src)])].filter(Boolean))
for (const src of [...pictures].sort()) {
  const vector = src.endsWith('.svg'), { width, height } = !mine && isPrivate(src) ? {} : await sharp('public' + src).metadata()
  shapes[src] = width ? [width, height] : known[src]
  for (const [to, w] of [[small(src), 640], [large(src), 1600]]) make(src, to, vector ? { density: 200 } : {}, s => s.resize({ width: w, withoutEnlargement: !vector }).webp({ quality: 82, effort: 6, smartSubsample: true }))
}
const logos = new Set(TOOLKIT[2].flatMap(f => f.tools).map(([, name]) => name))
for (const name of logos) make(`/logos/${name}.svg`, logo(name), { density: 400 }, s => s.resize(160, 160, { fit: 'inside' }).webp({ quality: 90 }))
const named = [...readFileSync('main.js', 'utf8').matchAll(/['"](\/(?:art\/[\w./-]+|disc)\.(?:jpg|png))['"]/g)].map(m => m[1])
const room = new Set([...Object.values(PROJECTS).map(p => p.logo), ...named])
for (const src of room) make(src, forRoom(src), {}, s => s.webp({ quality: 86, effort: 6, smartSubsample: true, alphaQuality: 100 }))

for (let n = 0; n < jobs.length; n += 8) await Promise.all(jobs.slice(n, n + 8).map(run => run())) // a few at a time: decoding all of them at once needs a lot of memory
const text = JSON.stringify(shapes, null, 1) + '\n'
if (!existsSync('pictures.json') || readFileSync('pictures.json', 'utf8').replaceAll('\r', '') !== text) writeFileSync('pictures.json', text)
console.log(`${pictures.size + room.size} pictures and ${logos.size} logos ready, ${jobs.length} made now`)
if (standIns) console.log(`My own photos and screenshots are not in this repo, so ${standIns} grey pictures were made to stand in for them.`)
