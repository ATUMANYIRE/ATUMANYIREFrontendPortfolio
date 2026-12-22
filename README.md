# Darlen Atumanyire · Frontend developer

My portfolio: one page, five chapters, plain HTML, CSS and JavaScript, with three.js as the only library.

| Chapter | What it is |
| --- | --- |
| Hello | A portrait drawn from 66,000 glowing dots. The loader ring is the real download of the 3D model. The light follows your cursor and the head turns to look at it |
| About, Stack, Now | A lightbulb (the idea), code brackets (the build) and a paper plane (the launch), each drawn in code and built live from about two hundred thousand grains. One scroll dissolves one object and forms the next. A cream block grows out of a corner and carries the headline. The cursor gently pushes the grains |
| Work | 21 screenshots of 7 projects on a sphere. Drag to rotate, open the grid view, click a frame for the lightbox |

Moving around: scroll, swipe, arrow keys, the nav links or the menu. One gesture moves one section. The play button tours the sections.
It respects reduced motion, and works with no WebGL (the text and the sphere still do).

## Run it

```bash
npm run dev      # http://localhost:4173 (any static server works)
npm test         # content, gestures and geometry checks
```

It is a static site: no build step. three.js 0.170.0 comes from jsDelivr through the import map in `index.html`.

## Where things are

| What | Where |
| --- | --- |
| Contact details, projects, skills | `js/content.js` |
| The 21 frames (order, captions) | `js/frames.js` |
| Words on each chapter | `index.html` |
| Design tokens, layouts (wide, tall, short) | `css/site.css` |
| Clock, chapters, gestures, menu | `js/main.js` |
| Dot portrait / particle objects / renderer | `js/bust.js`, `js/grains.js`, `js/gl.js` |
| Sphere, grid, lightbox | `js/sphere.js` |
| Pure logic with tests (wheel gate, block outline, layout) | `js/util.js`, `test/site.test.mjs` |
| The three drawn objects | `js/shapes.js` |
| The 3D model the portrait is made from | `assets/` |
| Screenshots (`img/<project>/`) and sphere thumbnails (`img/t/`) | `img/` |

The poster-style Next.js version of this site is in git history (commit `d7e9449`).
When you replace a screenshot, give it a new file name so an old cached copy isn't shown.
