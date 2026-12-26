// Builds the brief form's server code into the portfolio, as the one file Cloudflare Pages runs.
export default { publicDir: false, ssr: { noExternal: true }, build: { ssr: 'server/worker.js', outDir: 'dist-portfolio', emptyOutDir: false, rolldownOptions: { output: { entryFileNames: '_worker.js' } } } }
