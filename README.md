# Vertilo website

The public site for vertilo.tech. Built with Next.js (App Router), React 19, GSAP ScrollTrigger, and Lenis.

## Run it on your computer

Needs Node.js 22 or newer.

    npm install
    npm run dev

## Environment variables

Set `MONGODB_URI` in `.env` when connecting MongoDB.

## Where to change things

| What | File |
| --- | --- |
| All copy, chapters, hotspots, roles, FAQ, CRM link | `src/content/site.ts` |
| Subtitles | `src/content/cues.ts` and `public/film/*.vtt` |
| Colours, type and layout | `src/site.css` |
| Scroll film, pinning, cursor, preloader | `src/components/site/motion.ts` |
| Hero, marquee, modules, roles, FAQ, footer | `src/components/site/sections.tsx` |
| Six tour chapters and rail | `src/components/site/tour.tsx` |
| Inspect Screen | `src/components/site/inspect.tsx` |
| Film player | `src/components/site/film.tsx` |
| Book Demo form and API route | `src/components/site/demo.tsx`, `src/app/api/demo/route.ts` |
| Product screens | `public/screens` (each has a 1600px and an 800px version) |
| Page title and share image | `src/app-meta.json`, `SITE_URL` in `src/app/layout.tsx` |

## Film hosting

The player streams from the CDN addresses in the `STREAM` constant in `film.tsx`. The copies in `public/film` are the automatic backup.
