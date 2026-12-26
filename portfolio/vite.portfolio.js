// Builds the portfolio alone, ready to publish: npm run build:portfolio
// Only the files it uses are copied, so nothing from the 3D room goes public with it.
import { cpSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { ROOM } from './addresses.js'
const OUT = 'dist-portfolio'
const LICENCES = { 'Readex Pro': '@fontsource-variable/readex-pro' }
// a second visit should not ask for everything again: hashed files never change, pictures are kept for a day
const KEEP = '\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n' + ['bag', 'web', 'scenes'].map(d => `\n/${d}/*\n  Cache-Control: public, max-age=86400\n`).join('')
export default ({ mode }) => {
  const { VITE_SITE = '' } = loadEnv(mode, '.', 'VITE_')
  const site = {
    name: 'portfolio-site',
    transformIndexHtml: page => page.replaceAll('%VITE_SITE%', VITE_SITE),
    closeBundle() {
      renameSync(`${OUT}/portfolio.html`, `${OUT}/index.html`)
      cpSync('site', OUT, { recursive: true }); writeFileSync(`${OUT}/_headers`, readFileSync('public/_headers', 'utf8').trimEnd() + KEEP); for (const all of ['web', 'cv', 'bag', 'scenes', 'demos']) cpSync(`public/${all}`, `${OUT}/${all}`, { recursive: true })
      writeFileSync(`${OUT}/licenses.txt`, Object.entries(LICENCES).map(([name, from]) => `${name}\n\n${readFileSync(`node_modules/${from}/LICENSE`, 'utf8')}`).join('\n\n----------\n\n'))
    },
  }
  return { publicDir: false, plugins: [site], define: { 'import.meta.env.VITE_ROOM': JSON.stringify(ROOM) }, build: { outDir: OUT, rolldownOptions: { input: ['portfolio.html', 'estimate/index.html'] } } }
}
