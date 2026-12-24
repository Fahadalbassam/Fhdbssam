// Prints the CV to PDF in both languages with the Chrome or Edge on this computer: npm run build:cv
// It uses the same words and layout as the site, so the download never falls behind the page.
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { createServer } from 'vite'

const BROWSERS = [process.env.BROWSER_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium']
const browser = BROWSERS.find(path => path && existsSync(path))
if (!browser) throw new Error('Chrome or Edge was not found. Set BROWSER_PATH to it.')
const server = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false }, logLevel: 'error' })
await server.listen()
const { port } = server.httpServer.address(), profile = mkdtempSync(join(tmpdir(), 'cv-'))
mkdirSync('public/cv', { recursive: true })
try {
  for (const [lang, name] of [['en', 'Fahad_Al-Bassam_CV'], ['ar', 'Fahad_Al-Bassam_CV_Arabic']]) {
    const file = resolve(`public/cv/${name}.pdf`); rmSync(file, { force: true })
    await promisify(execFile)(browser, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, '--no-pdf-header-footer', '--virtual-time-budget=10000', `--print-to-pdf=${file}`, `http://127.0.0.1:${port}/cv-print.html?lang=${lang}`], { timeout: 60000 })
    const pages = readFileSync(file, 'latin1').match(/\/Type\s*\/Page\b/g)?.length
    if (pages !== 1) throw new Error(`${name}.pdf has ${pages} pages; the CV should fit on one`)
    console.log(`${name}.pdf`)
  }
} finally {
  await server.close(); rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}
