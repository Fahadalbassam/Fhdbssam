// PROTOTYPE. Starts the portfolio page.
import { mountSpace } from './space.js'
import { openingPond } from './pond.js'
import { t, onLanguage, languageButton } from './i18n.js'

const $ = id => document.getElementById(id)
const ROOM = import.meta.env.VITE_ROOM ?? '/' // where the 3D room lives; left empty while it is not published
if (ROOM) $('room').href = ROOM; else $('room').remove()
const label = () => { if (ROOM) $('room').textContent = t('Visit my room') }
label(); onLanguage(label); languageButton($('lang'))
mountSpace($('space'), $('crumbs'))
openingPond($('space'), $('bar'))
