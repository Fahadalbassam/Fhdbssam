// Builds the 3D room alone, ready to publish: npm run build:room
// Only the files it uses are copied.
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { PORTFOLIO } from './addresses.js'
const OUT = 'dist-room'
const LICENCES = { 'Readex Pro': '@fontsource-variable/readex-pro', 'three.js': 'three' }
const room = {
  name: 'room-site',
  closeBundle() {
    const files = new Set(['_headers', 'tex', 'models', 'web', 'web-room'])
    for (const path of files) { if (!existsSync(`public/${path}`)) throw new Error(`The room uses /${path}, but public/${path} is missing`); cpSync(`public/${path}`, `${OUT}/${path}`, { recursive: true }) }
    writeFileSync(`${OUT}/robots.txt`, 'User-agent: *\nAllow: /\n')
    writeFileSync(`${OUT}/licenses.txt`, Object.entries(LICENCES).map(([name, from]) => `${name}\n\n${readFileSync(`node_modules/${from}/LICENSE`, 'utf8')}`).join('\n\n----------\n\n') + '\n\n----------\n\nSurface textures: Poly Haven, CC0\n')
  },
}
export default { publicDir: false, plugins: [room], define: { 'import.meta.env.VITE_PORTFOLIO': JSON.stringify(PORTFOLIO) }, build: { outDir: OUT, rolldownOptions: { input: 'index.html' } } }
