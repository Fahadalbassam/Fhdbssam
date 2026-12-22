# Fahad Al-Bassam

Hi, I'm Fahad, a computer science student in Dammam, Saudi Arabia. I made this portfolio to showcase my abilities and my eye for detail.

It's two websites, both in English and Arabic:

- **My portfolio:** [fhdbssam.com](https://fhdbssam.com)
- **My childhood room in 3D:** [room.fhdbssam.com](https://room.fhdbssam.com)

## What I do

- **Design:** UI and UX, prototyping, logos and visual identity
- **Websites and apps:** Next.js, React, TypeScript, Node.js
- **Backend and data:** APIs, Python, FastAPI, PostgreSQL, MySQL, MongoDB
- **Infrastructure:** Docker, Linux, Nginx, Cloudflare, CI/CD

## How I made it

I started with the room. The first version was just grey boxes, to see if moving around it felt good. It did, so I kept going, and then built the portfolio to go with it.

### The portfolio

I wanted it white and simple, but not boring. My projects, certificates and CV sit in folders on one page. When you open one, everything else moves out of the way.

The opening is a koi pond, inspired by Aang's scene with the Ocean Spirit in *Avatar: The Last Airbender*. I wanted to mimic his drop into the water. It's drawn with nothing but text characters. The ripples come from a small water simulation, so they bend my name when they pass through it. Then a drop falls, the fish swim off, and the moonlight turns into the white page. Click the small pond to go back.

In Arabic the whole layout flips, and my name gets its own calligraphy.

| The opening | The page after it |
|---|---|
| ![The koi pond with فهد written in the water](images/pond-arabic.jpg) | ![The portfolio's front page in Arabic](images/portfolio-arabic.jpg) |

### The room

The room is built in code with Three.js, from the bed to the old TV. The light comes from things you can see: the chandelier, the window, the desk lamp and the screens.

You can use what's in it, too. The PC opens my folders, the TV shows my hackathon projects and JNBK, and you can pick up the medals and play the records.

3D can be heavy, so it only redraws when something moves, and it lowers the quality a little if your device is struggling.

### Built with

JavaScript, HTML, CSS, Three.js, GSAP, WebGL and Vite. Hosted on Cloudflare Pages.

## Inspiration

- **Eden and SpaceFS**, for how folders open and everything moves around them
- **Anas's personal site**, for keeping it simple and keeping the old versions online
- **Halil Çolak's ASCII animations**, for drawing with text
- **Avatar: The Last Airbender**, for the koi pond and the drop
- **The room I grew up in**

## Run it yourself

You need Node.js.

```sh
cd portfolio
npm install
npm run dev
```

Then open `localhost:5188` for the room, or `localhost:5188/portfolio.html` for the portfolio.

My photos, certificates and screenshots aren't in this repo, so you'll see gaps where they should be. `build:portfolio` and `build:room` won't work without them.

## Where things are

Everything is in the `portfolio` folder:

| Files | What's in them |
|---|---|
| `content.js`, `cv.js`, `toolkit.js` | The words on both sites |
| `ar.js` | The Arabic |
| `portfolio.html`, `space.js` | The portfolio |
| `pond.js`, `pond-ascii.js`, `koi.js` | The koi pond |
| `index.html`, `main.js`, `post.js` | The room |
| `screens.js`, `folders.js` | The room's TV and PC |

## Versions

This is v1. When I make a new one, the old one stays online.

## Credits

The wood, wall and fabric textures are from Poly Haven (CC0). The fonts are Readex Pro, Aref Ruqaa and Great Vibes. Logos and brand names belong to their owners.
