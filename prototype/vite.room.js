// Builds the 3D room alone, ready to publish: npm run build:room
// Only the files it uses are copied. VITE_PORTFOLIO is the portfolio's address.
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
const OUT = 'dist-room'
const SOURCES = ['main.js', 'screens.js', 'post.js', 'content.js', 'index.html', 'room.css', 'folders.css']
const LICENCES = { 'Readex Pro': '@fontsource-variable/readex-pro', 'three.js': 'three' }
const room = {
  name: 'room-site',
  closeBundle() {
    const files = new Set(['_headers', 'disc.jpg', 'tex', 'models'])
    for (const file of SOURCES) {
      const source = readFileSync(file, 'utf8')
      for (const [, path] of source.matchAll(/['"(]\/((?:art|pictures)\/[\w./-]+\.\w+)/g)) files.add(path)
      if (file === 'content.js') for (const [, name] of source.matchAll(/\bimg: '([\w-]+)'/g)) files.add(`art/files/${name}.jpg`)
    }
    for (const path of files) { if (!existsSync(`public/${path}`)) throw new Error(`The room uses /${path}, but public/${path} is missing`); cpSync(`public/${path}`, `${OUT}/${path}`, { recursive: true }) }
    writeFileSync(`${OUT}/robots.txt`, 'User-agent: *\nAllow: /\n')
    writeFileSync(`${OUT}/licenses.txt`, Object.entries(LICENCES).map(([name, from]) => `${name}\n\n${readFileSync(`node_modules/${from}/LICENSE`, 'utf8')}`).join('\n\n----------\n\n') + '\n\n----------\n\nSurface textures: Poly Haven, CC0\n')
  },
}
export default { publicDir: false, plugins: [room], build: { outDir: OUT, rolldownOptions: { input: 'index.html' } } }
