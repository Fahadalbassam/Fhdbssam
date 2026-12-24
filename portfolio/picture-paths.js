// Where pictures.js puts the web version of a picture
const path = (src, size) => `/web/${src.slice(1).replace(/[^a-z0-9]+/gi, '-')}-${size}.webp`
// The room's own pictures, made lighter the same way
export const forRoom = src => `/web-room/${src.slice(1).replace(/[^a-z0-9]+/gi, '-')}.webp`
export const small = src => path(src, 'small'), large = src => path(src, 'large'), logo = name => `/web/logo-${name}.webp`
