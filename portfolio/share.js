// Copy link: the address of what is open, in the language it is being read in, so whoever gets it sees the same thing.
import { t, rtl } from './i18n.js'
import { html } from './html.js'
export const copyButton = () => html`<button class="see" data-copy>${t('Copy link')}</button>`
export const linkHere = () => { const url = new URL(location.pathname, location.origin); url.searchParams.set('lang', rtl() ? 'ar' : 'en'); url.hash = location.hash; return url.href }
export async function copyLink(button) {
  const link = linkHere(); let done = true
  try { await navigator.clipboard.writeText(link) } catch { done = false }
  if (!done) { prompt(t('Copy this link:'), link); return } // the clipboard can be blocked, so the link is shown to copy by hand
  button.textContent = t('Link copied'); button.setAttribute('aria-live', 'polite')
  setTimeout(() => { button.textContent = t('Copy link') }, 2000)
}
