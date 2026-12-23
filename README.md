# Vartilo website

The public site for vartilo.tech. Built with Next.js (App Router), React 19, GSAP ScrollTrigger, and Lenis. Ready to deploy on Vercel.

## Run it on your computer

Needs Node.js 22 or newer.

    npm install
    npm run dev

## Deploy on Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js** is detected automatically).
3. Add environment variables in **Project Settings -> Environment Variables** (see `.env.example`):
   - `MONGODB_URI`
   - `NEXT_PUBLIC_SITE_URL` (optional; defaults to Vercel's production domain or `https://vartilo.tech`)
4. Click **Deploy**.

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
| Page title, share image, site URL | `src/app-meta.json`, `src/lib/site-url.ts` |

## Film hosting

The player streams from the CDN addresses in the `STREAM` constant in `film.tsx`. The copies in `public/film` are the automatic backup.
