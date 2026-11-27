# Darlen Atumanyire · Frontend developer

My portfolio, built with Next.js, React, TypeScript and Tailwind CSS, with a poster-style design.

It has a home page, case studies for four projects and a résumé with a PDF download.
Animation is plain CSS and a few lines of React, with no animation library.

## Run it

Needs Node 22.18 or newer, because the test and the résumé script read the TypeScript content file directly.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # checks the content file, the pictures and the résumé
npm run build
```

## Where things are

| What | Where |
| --- | --- |
| Contact details, projects, experience and skills | `data/projects.ts` |
| Home page text | `app/page.tsx` |
| Résumé profile and project lines | `app/resume/page.tsx` |
| Design: colours, type and layout | `app/globals.css` |
| Screenshots | `public/img/<project>/` |

When you replace a screenshot, give it a new file name, so an old cached copy isn't shown.

## Update the résumé PDF

The "Download résumé" buttons serve `public/Darlen-Atumanyire-Frontend-Developer.pdf`.
After changing anything the résumé shows, start the site, then run:

```bash
npm run resume                              # site on port 3000
URL=http://localhost:3217 npm run resume    # any other port
```

It uses Google Chrome. Set `CHROME` to its path if it isn't in the usual place on a Mac.
It reports an error if the résumé no longer fits on one page.

## Put it online

Import this repository at [vercel.com/new](https://vercel.com/new). No environment variables are needed.
