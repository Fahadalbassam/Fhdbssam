// Starts the room. The message is on the screen before the 3D has even arrived, and anything that goes wrong while it is being built ends in a message too.
import { stuck } from './opening.js'
import('./main.js').catch(error => { console.error(error); stuck() })
