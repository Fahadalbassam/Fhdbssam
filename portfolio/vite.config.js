import { readFileSync } from 'node:fs'
// The published site's security headers, so a preview behaves like the real thing. Localhost has no HTTPS, so the two HTTPS rules are left out.
const headers = Object.fromEntries(readFileSync(new URL('./public/_headers', import.meta.url), 'utf8').split('\n').filter(l => /^ {2}\S/.test(l)).map(l => {
  const [name, ...value] = l.trim().split(': '); return [name, value.join(': ').replace('; upgrade-insecure-requests', '')]
}))
delete headers['Strict-Transport-Security']
// The room, the portfolio it opens, and the website estimate.
export default { build: { rolldownOptions: { input: ['index.html', 'portfolio.html', 'estimate/index.html'] } }, preview: { headers } }
