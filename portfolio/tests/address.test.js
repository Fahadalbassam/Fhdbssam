import test from 'node:test'
import assert from 'node:assert/strict'
import { readAddress, parentOf } from '../address.js'

const FOLDERS = [
  { id: 'projects', files: [{ id: 'mockhub' }, { id: 'regi' }] },
  { id: 'code', extra: true, files: [{ id: 'regi' }] },
  { id: 'how-i-built-it', extra: true, files: [{ id: 'mockhub' }] },
  { id: 'designs', extra: true, sections: [{ id: 'website-samples' }], files: [{ id: 'selah' }] },
]
const close = hash => parentOf(readAddress(hash, FOLDERS))

test('Close goes to the folder of what is open', () => {
  assert.equal(close('#projects/regi'), '#projects')
  assert.equal(close('#files/code/regi'), '#files/code')
  assert.equal(close('#files/how-i-built-it/mockhub'), '#files/how-i-built-it')
  assert.equal(close('#files/designs/selah'), '#files/designs')
})
test('Close does not depend on what was open before', () => {
  for (const before of ['#files/code/regi', '#projects/mockhub', '#files/designs/selah', '#cv', '']) { close(before); assert.equal(close('#files/how-i-built-it/mockhub'), '#files/how-i-built-it') }
})
test('Close steps out of folders, sections and sheets', () => {
  assert.equal(close('#projects'), '#'); assert.equal(close('#files/code'), '#files'); assert.equal(close('#files/designs/website-samples'), '#files')
  assert.equal(close('#cv'), '#'); assert.equal(close('#files/cv'), '#files'); assert.equal(close('#timeline'), '#'); assert.equal(close('#files'), '#')
})
test('a section opens its folder, and folders that are not on the front page need #files', () => {
  const at = readAddress('#files/designs/website-samples', FOLDERS)
  assert.equal(at.folder.id, 'designs'); assert.equal(at.section, 'website-samples'); assert.equal(at.file, undefined)
  assert.equal(readAddress('#designs', FOLDERS).folder, undefined)
})
