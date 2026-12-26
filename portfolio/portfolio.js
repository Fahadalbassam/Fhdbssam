// Starts the portfolio page.
import { mountSpace } from './space.js'
import { t, onLanguage, languageButton, inThisLanguage } from './i18n.js'

const $ = id => document.getElementById(id)
const ROOM = import.meta.env.VITE_ROOM ?? '/' // where the 3D room lives: its own address once built, this server while working on it
const label = () => { $('room').href = inThisLanguage(ROOM); $('room').textContent = t('Visit my room'); for (const a of $('quick').children) a.textContent = t(a.dataset.name); $('quick').setAttribute('aria-label', t('Shortcuts')) }
label(); onLanguage(label); languageButton($('lang'))
mountSpace($('space'), $('crumbs'))
