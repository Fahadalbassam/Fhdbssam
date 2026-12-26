// What is open lives in the address, so the Back button, a reload and a shared link all work:
//   #projects/regi                   a file in a folder on the front page
//   #files/designs/selah             the same in the file page, which also holds the folders that are not on the front page
//   #files/designs/website-samples   a folder, opened at one of its sections
//   #cv, #timeline                   the two sheets
export function readAddress(hash, folders) {
  const path = hash.replace(/^#/, '').split('/'), browsing = path[0] === 'files'; if (browsing) path.shift()
  const [a, b] = path
  if (a === 'cv' || a === 'timeline') return { sheet: a, browsing }
  const folder = folders.find(d => d.id === a && (browsing || !d.extra))
  return { folder, file: folder?.files.find(f => f.id === b), section: browsing ? folder?.sections?.find(s => s.id === b)?.id : undefined, browsing }
}
export const addressIn = (at, ...path) => '#' + [at.browsing && 'files', ...path].filter(Boolean).join('/')
// Where Close goes: always one step up from what is open, however the visitor got to it. The way they came is what the Back button is for.
export const parentOf = at => at.file ? addressIn(at, at.folder.id) : at.folder || at.sheet ? addressIn(at) : '#'
