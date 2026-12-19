# KeySpace 3D

**Live app:** [https://denislopdev.github.io/keyspace-3d/](https://denislopdev.github.io/keyspace-3d/)

A multilingual 3D virtual keyboard that runs entirely in the browser. Type in English, Russian, Ukrainian, Spanish, or Hebrew, then switch the keys into a sphere, helix, or grid.

---

## Try it

[![Open KeySpace 3D](https://img.shields.io/badge/Open-KeySpace%203D-0a6c82?style=for-the-badge&logo=github)](https://denislopdev.github.io/keyspace-3d/)

Or open: **https://denislopdev.github.io/keyspace-3d/**

---

## What it does

| Feature | Details |
|--------|---------|
| Layouts | English, Русский, Українська, Español, עברית |
| Typing | On-screen keys, Shift, Caps, Backspace, Enter, Space, arrows |
| Physical keys | Uses the selected layout, like an OS keyboard switch |
| 3D shapes | Keyboard, Sphere, Helix, Grid |
| View | Drag to rotate, scroll or pinch to zoom, auto rotate |
| Output | Character count, Copy, Clear |
| Themes | Cyan, amber, violet, emerald, light |
| Statistics | Public page with visits, referrers, language, and stay time |
| Privacy | Typed text stays in the browser. Visit counters use the free Abacus API |

---

## How to use

1. Choose a language
2. Click keys, or type on a physical keyboard
3. Drag the stage to rotate, scroll or pinch to zoom
4. Copy the text when you are done
5. Open **Statistics** for visit numbers, or use **Theme** to change colors

---

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

---

## Stack

Vanilla **HTML · CSS · JavaScript** — no build step, no backend, no Three.js runtime.

The 3D motion is CSS transforms, inspired by the [Three.js CSS3D periodic table](https://threejs.org/examples/css3d_periodictable.html).

Hosted with **GitHub Pages** from the `main` branch.
