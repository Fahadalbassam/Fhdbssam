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

![The front page of my portfolio](images/portfolio-english.jpg)

I wanted it white and simple, but not boring. My projects, certificates and CV sit in folders on one page. When you open one, everything else moves out of the way.

It opens with a black messenger bag with my name on the keychain. Click it or scroll down and it falls on its back, everything spills out, and the folders arrange themselves to fit your window. You can drag things around too. I made the bag in Blender.

![The bag lying open with my folders spilling out](images/bag-opening.jpg)

There's a timeline of my certificates, competitions and projects, and the CV can be downloaded as a PDF. In Arabic the whole layout flips.

![The same page in Arabic](images/portfolio-arabic.jpg)

### The room

![My childhood room in 3D](images/room.jpg)

The room is built in code with Three.js, from the bed to the old TV. The light comes from things you can see: the chandelier, the window, the desk lamp and the screens.

You can use what's in it, too. The PC opens my folders, the TV shows my hackathon projects and JNBK, and you can pick up the medals and play the records.

3D can be heavy, so it only redraws when something moves, and it lowers the quality a little if your device is struggling.

In these pictures I left my certificates, medals and badges blank.

### Built with

JavaScript, HTML, CSS, Three.js, GSAP, WebGL and Vite. Hosted on Cloudflare Pages.

## Inspiration

- **Eden and SpaceFS**, for how folders open and everything moves around them
- **Anas's personal site**, for keeping it simple and keeping the old versions online
- **The Carhartt messenger bag**, for the bag it opens with
- **The room I grew up in**

## Run it yourself

You need Node.js.

```sh
cd portfolio
npm install
npm run dev
```

Then open `localhost:5188` for the room, or `localhost:5188/portfolio.html` for the portfolio.

My photos, certificates and screenshots aren't in this repo, so plain grey pictures stand in for them.

`npm run build:portfolio` and `npm run build:room` build each site on its own. The portfolio one also prints my CV to PDF, so it needs Chrome or Edge.

## Where things are

Everything is in the `portfolio` folder:

| Files | What's in them |
|---|---|
| `content.js`, `cv.js`, `toolkit.js` | The words on both sites |
| `ar.js` | The Arabic |
| `portfolio.html`, `space.js` | The portfolio |
| `bag.js`, `bag-front.js`, `spill.js` | The bag it opens with, and how everything spills out of it |
| `drag.js` | Dragging things around |
| `pictures.js` | Makes small, fast-loading versions of the pictures for both sites |
| `opening.js` | What the room shows while it loads, or if a phone cannot open it |
| `timeline.js` | The timeline: add a line at the top for anything new |
| `more-files.js` | The extra folders in the file page |
| `stories/`, `write-ups.js` | "How I built it": the words, one file for each project |
| `write-up-view.js`, `offices.js` | The page those stories are shown on, and the two offices in the Selah one |
| `cv-view.js`, `print-cv.js` | The CV page, and its PDF |
| `index.html`, `main.js`, `post.js` | The room |
| `screens.js`, `folders.js` | The room's TV and PC |

## Versions

This is v1. When I make a new one, the old one stays online.

## Credits

The wood, wall and fabric textures are from Poly Haven (CC0). The font is Readex Pro. Logos and brand names belong to their owners.

All rights reserved. The code is here to read, not to reuse.
