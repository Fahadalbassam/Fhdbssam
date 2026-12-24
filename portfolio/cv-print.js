import { CV } from './cv.js'
import { cvPage } from './cv-view.js'
import { render } from './html.js'
const lang = new URLSearchParams(location.search).get('lang') === 'ar' ? 'ar' : 'en', cv = CV[lang]
document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
document.title = lang === 'ar' ? `السيرة الذاتية | ${cv.name}` : `${cv.name}, CV`
render(document.body, cvPage(cv))
