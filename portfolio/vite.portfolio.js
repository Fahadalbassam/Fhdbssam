// Builds the portfolio alone, ready to publish: npm run build:portfolio
// Only the files it uses are copied, so nothing from the 3D room goes public with it.
import { cpSync, readFileSync, renameSync, writeFileSync, mkdirSync } from 'node:fs'
import { loadEnv } from 'vite'
const OUT = 'dist-portfolio'
const LICENCES = { 'Readex Pro': '@fontsource-variable/readex-pro', 'Aref Ruqaa': '@fontsource/aref-ruqaa', 'Great Vibes': '@fontsource/great-vibes' }
export default ({ mode }) => {
  const { VITE_SITE = '' } = loadEnv(mode, '.', 'VITE_')
  const site = {
    name: 'portfolio-site',
    transformIndexHtml: page => page.replaceAll('%VITE_SITE%', VITE_SITE),
    closeBundle() {
      renameSync(`${OUT}/portfolio.html`, `${OUT}/index.html`)
      cpSync('site', OUT, { recursive: true }); cpSync('public/_headers', `${OUT}/_headers`); for (const all of ['logos', 'pictures']) cpSync(`public/${all}`, `${OUT}/${all}`, { recursive: true })
      const pictures = new Set(); mkdirSync(`${OUT}/art/files`, { recursive: true })
      const source = readFileSync('content.js', 'utf8')
      for (const [, name] of source.matchAll(/\bimg: '([\w-]+)'/g)) pictures.add(`art/files/${name}.jpg`)
      for (const [, path] of source.matchAll(/'\/(art\/[\w./-]+)'/g)) pictures.add(path)
      for (const path of pictures) cpSync(`public/${path}`, `${OUT}/${path}`)
      writeFileSync(`${OUT}/licenses.txt`, Object.entries(LICENCES).map(([name, from]) => `${name}\n\n${readFileSync(`node_modules/${from}/LICENSE`, 'utf8')}`).join('\n\n----------\n\n'))
    },
  }
  return { publicDir: false, plugins: [site], define: { 'import.meta.env.VITE_ROOM': JSON.stringify(loadEnv(mode, '.', 'VITE_').VITE_ROOM ?? '') }, build: { outDir: OUT, rolldownOptions: { input: 'portfolio.html' } } }
}
