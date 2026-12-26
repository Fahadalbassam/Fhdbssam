// How a story is written. Each project's file holds its story in both languages:
//   title, tag, lead, facts [[name, value]], picture [picture, caption] (what the page opens with), sections
// A section can have: title, text, compare (before and after, with a handle), scene, nums [[number, what it is]], steps and cards [[title, text]],
//   table { head, rows }, points, pics [[picture, caption]] (phones: true for phone screens, large: true for one below the other) and note.
export const gh = repo => `https://github.com/Fahadalbassam/${repo}`
export const pic = name => `/art/how/${name}.jpg`
export const picturesOf = story => [...new Set(['en', 'ar'].flatMap(lang => [story[lang].picture?.[0], ...story[lang].sections.flatMap(s => [...(s.pics ?? []).map(([src]) => src), ...(s.compare ? [s.compare.before, s.compare.after] : [])])].filter(Boolean)))]
