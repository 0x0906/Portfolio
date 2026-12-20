# Vignesh M · Portfolio

A responsive portfolio built with Next.js, TypeScript and React. Pet the pixel cat, activate the name to change its color, or drag and release the yarn to play catch. The cat, name and yarn also work with Enter or Space.

The hero includes the color picker and animation controls. Animations play by default. Visitors who prefer reduced motion can opt in. The site remembers both settings in the browser.

## Local development

Install with `npm ci`, start `npm run dev`, and open [localhost:3000](http://localhost:3000). Use `npm.cmd` in PowerShell if script execution is disabled.

Run `npm run typecheck` to check the types. For production, run `npm run build` and then `npm start`. Use a Next.js host or a Node.js server so the portrait image optimizer is available.

## Seasonal previews

The browser uses local dates for Halloween (October 25–31), Christmas (December 1–25) and New Year (December 26–January 1). Only the active overlay mounts. Preview any effect by appending `?preview=halloween`, `?preview=christmas`, or `?preview=new-year` to the home page URL. Remove the query to resume automatic scheduling.

## Updating the portfolio

- Edit [app/portfolio.ts](app/portfolio.ts) for project links, profile links, quotes, training, degrees and certificates.
- Edit [app/hero.tsx](app/hero.tsx) for the introduction and [app/page.tsx](app/page.tsx) for the biography and skills.
- The [pixel cat](app/cat.tsx) is a scalable inline SVG. Edit [app/globals.css](app/globals.css) for colors, responsive sizing and motion.
- Replace [public/Vignesh_M_Resume.pdf](public/Vignesh_M_Resume.pdf) to update the public resume.

- Replace `public/admin.png` and rebuild to update the About me photo.
- Edit [app/palettes.css](app/palettes.css) and [app/palettes.ts](app/palettes.ts) to update the six color palettes and their names.

## Project previews

[Projects](app/projects.tsx) lets visitors switch between TrimURL and Portfolify. Use the TV buttons or the left and right arrow keys while a channel button has focus. Both local previews load immediately. As the TV approaches the viewport the browser requests [static screenshots](https://www.thum.io/documentation/api/url) and keeps both channels mounted. If a request fails or the browser signals data saving, the TV keeps the local [TrimURL](public/trimurl-preview.svg) and [Portfolify](public/portfolify-preview.svg) previews. Open **How I built it** to read the implementation notes and tools.

## Quotes

The ten quotes in [app/portfolio.ts](app/portfolio.ts) rotate every seven seconds while visible. Hovering over a quote pauses the timer. Swipe, select an arrow, or use the arrow keys to browse manually. Press Play to resume. Reduced motion starts with autoplay off.
