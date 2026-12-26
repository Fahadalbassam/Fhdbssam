// Starts the portfolio page.
import { mountSpace } from './space.js'
import { t, onLanguage, languageButton } from './i18n.js'

const $ = id => document.getElementById(id)
$('room').href = import.meta.env.VITE_ROOM ?? '/' // where the 3D room lives: its own address once built, this server while working on it
const label = () => { $('room').textContent = t('Visit my room') }
label(); onLanguage(label); languageButton($('lang'))
mountSpace($('space'), $('crumbs'))
