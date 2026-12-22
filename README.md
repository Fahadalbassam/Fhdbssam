# Fahad Al-Bassam

My portfolio. It exists to show my design and my skills.

I'm a computer science student in Dammam, Saudi Arabia. I build real products with an eye for design and professionalism.

- **Portfolio:** [fhdbssam.com](https://fhdbssam.com)
- **My room in 3D:** [room.fhdbssam.com](https://room.fhdbssam.com)

Both are in English and Arabic, and work on phones and computers.

## What I do

- **Design:** UI and UX, prototyping, logos and visual identity
- **Websites and apps:** Next.js, React, TypeScript, Node.js, in Arabic and English
- **Backend and data:** APIs, Python, FastAPI, PostgreSQL, MySQL, MongoDB
- **Infrastructure:** Docker, Linux, Nginx, Cloudflare, CI/CD

## How the project was made

It started as a rough grey-box room, to find out whether moving between places in it felt good. Then it grew into two sites that share the same content and link to each other.

### The portfolio

- **One white space.** Folders, files and the CV all lie on one page. Opening something moves everything else out of the way, so you never leave the page. What is open is kept in the address, so the Back button and shared links work.
- **The koi pond.** The opening is a pond made entirely of text characters. A small scene is painted on a canvas, a simulation carries real waves across it, and the graphics card picks the character that best fits each spot. A drop falls, the koi swim off, and the moonlight spreads until it becomes the white page. Press the small pond to go back.
- **Arabic and English.** The layout mirrors for Arabic, and the name in the water has its own calligraphy in each language.

### The room

- **Modelled in code** with Three.js, down to the furniture, the old TV and the PC. The duvet's shape comes from a cloth simulation.
- **Light has a source.** It comes from the chandelier, the window, the lamps and the screens, with soft shading in corners and creases.
- **It's usable.** The PC opens my folders, the TV plays my projects, and the medals and records can be picked up.
- **Kept light.** It only redraws when something changes, and lowers its sharpness for a moment if a device is slow.

### Built with

Plain JavaScript, HTML and CSS, with Three.js, GSAP, WebGL and Vite. It's hosted on Cloudflare Pages, with strict security headers.

## Inspiration

- **Eden**, the app by the SpaceFS founders: folders that open and rearrange in one space
- **SpaceFS:** its clean, polished feel
- **Anas's personal site:** simple, and its older versions stay online
- **Halil Çolak's ASCII animations:** pictures made from text
- **Avatar: The Last Airbender:** the two koi circling each other
- **The room I grew up in**

## Run it

You need Node.js.

```sh
cd prototype
npm install
npm run dev
```

The room opens at `localhost:5188`, and the portfolio at `localhost:5188/portfolio.html`.

My photos, certificates and project screenshots are not in this repository, so those pictures will be missing in your copy. The two publishing commands, `build:portfolio` and `build:room`, need them.

## Where things are

Everything is in `prototype/`:

| Files | What they do |
|---|---|
| `content.js`, `cv.js`, `toolkit.js`, `ar.js` | Everything written on the sites, and its Arabic |
| `portfolio.html`, `space.js` | The portfolio page |
| `pond.js`, `pond-ascii.js`, `koi.js` | The koi pond |
| `index.html`, `main.js`, `post.js` | The 3D room and its lighting |
| `screens.js`, `folders.js` | The room's TV and PC screens |

## Versions

This is **v1**. When a new version comes out, the older designs will stay online, so you can always go back and see them.

## Credits

Surface textures are from Poly Haven (CC0). The fonts are Readex Pro, Aref Ruqaa and Great Vibes. Logos and brand names belong to their owners.
