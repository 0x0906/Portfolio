# Vignesh M · Portfolio

A personal portfolio built with Next.js, React and TypeScript. Visitors can play with a pixel cat, switch projects on a retro TV, browse quotes and choose a color palette. The site also includes seasonal effects and an optional visitor stats strip.

## Run locally

Use **Node.js 22.18 or later** and npm. Download or clone the repository, then open a terminal in the folder containing `package.json`.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Stop the development server with **Ctrl+C**. If Windows PowerShell blocks npm scripts, use `npm.cmd` in place of `npm`.

**A fresh checkout works without credentials.** Development creates a local SQLite database in `.local/portfolio.sqlite` when the first visit is recorded.

## Configure visitor stats

| Environment | Without `DATABASE_URL` | With `DATABASE_URL` |
| --- | --- | --- |
| Local development | Stores visits in SQLite | Reads and writes the selected Neon database |
| Production build | Hides the stats strip | Shows the strip and uses Neon |

### Connect Neon (optional)

1. Choose a Neon project, branch and database. Use separate branches for development and production to keep test visits out of live totals.
2. In the Neon SQL Editor, run [db/portfolio.sql](db/portfolio.sql) on the selected database. It creates the table if needed and preserves existing rows.
3. To use Neon locally, copy [.env.example](.env.example) to `.env.local` beside `package.json`. Set `DATABASE_URL` to the pooled connection string from Neon’s **Connect** dialog. Restart the development server after changing the file.

If you prefer the terminal, configure `.env.local` first and run `npm run stats:setup` instead of step 2. Setup needs permission to create the table. The running app needs `SELECT`, `INSERT` and `UPDATE` access.

Keep the connection string in server-side environment settings. Never commit `.env.local` or put the value in a variable prefixed with `NEXT_PUBLIC_`.

### How the numbers work

- **Visits** counts a new session after 30 minutes without an update. A normal refresh keeps the current session.
- **Online now** estimates active browsers. Visible tabs send updates every 30 seconds. A browser expires from the count after 65 seconds without an update.
- **Avg. visit** divides recorded time in visible tabs by total visits across all visitors. Closing a browser abruptly can lose part of the last interval.
- **Top countries** lists up to three countries using the first known country per browser. The list appears once a visit includes a valid [Vercel country header](https://vercel.com/docs/headers/request-headers#x-vercel-ip-country). Local development does not infer countries.

The stats endpoint sets a first-party, HTTP-only cookie scoped to `/api/stats` for one year. The database stores a random browser ID, the active tab ID, a last-seen timestamp, country code, visit count and visible time. It does not store IP addresses or exact locations. Records remain until removed by the database operator.

## Customize the portfolio

| To change | Edit |
| --- | --- |
| Name, role and introduction | [app/hero.tsx](app/hero.tsx) |
| Biography and page sections | [app/page.tsx](app/page.tsx) |
| Projects, contact links, skills, training, degrees, certificates and quotes | [app/portfolio.ts](app/portfolio.ts) |
| Portrait and résumé | [public/admin.png](public/admin.png) and [public/Vignesh_M_Resume.pdf](public/Vignesh_M_Resume.pdf) |
| Page title, metadata and holiday dates | [app/layout.tsx](app/layout.tsx) |
| Palette names and colors | [app/palettes.ts](app/palettes.ts) and [app/palettes.css](app/palettes.css) |
| Cat artwork and site styles | [app/cat.tsx](app/cat.tsx) and [app/globals.css](app/globals.css) |
| VM favicon and home screen icon | [app/icon.svg](app/icon.svg), [app/favicon.ico](app/favicon.ico) and [app/apple-icon.png](app/apple-icon.png) |

For each project, add a local preview to `public/` using the lowercase project name followed by `-preview.svg`. For example, TrimURL uses [trimurl-preview.svg](public/trimurl-preview.svg). The TV loads the local image immediately and can request a screenshot from [Thum.io](https://www.thum.io/) as it approaches the viewport. The local preview stays visible if the request fails or the browser signals data saving.

### Controls and seasonal previews

Click the cat or press **Enter** or **Space** while it has focus. Drag and release the yarn to play catch. Use the channel buttons to switch projects. Hover over the stats or press and hold to pause scrolling. Turning animations off shows one static list. The browser remembers the selected palette and motion preference.

Seasonal effects follow the visitor’s local date. Open a preview link while the development server is running. Remove the query string to return to the automatic schedule.

| Effect | Dates | Local preview |
| --- | --- | --- |
| Halloween | October 25–31 | [Halloween](http://localhost:3000/?preview=halloween) |
| Christmas | December 1–25 | [Christmas](http://localhost:3000/?preview=christmas) |
| New Year | December 26–January 1 | [New Year](http://localhost:3000/?preview=new-year) |

The New Year pilot tows a banner with the incoming year. It crosses the page about every 24 seconds and alternates direction. Use the motion control in the hero to pause seasonal effects.

## Test and deploy

```sh
npm run typecheck
npm run stats:test
npm run build
npm run test:production
npm start
```

The stats tests use an in-memory database. The production test starts the built site on a temporary local port, checks security headers, icons and invalid requests, then stops the server. Run `npm audit` with registry access to check dependency advisories.

Stop the development server before starting the production server on the same port. Open [localhost:3000](http://localhost:3000) to check the production build.

For Vercel, import the GitHub repository as a Next.js project. If you want production stats, initialize the production database and add `DATABASE_URL` to the project’s **Production** environment before deploying. Redeploy after changing the variable. Other hosts need a Node.js server to run the stats API and image optimizer.

## Before pushing to GitHub

Keep `package-lock.json`, the blank `.env.example` template, source folders and public assets in the repository. Check that your portrait, résumé and contact links are intended for public viewing. Review `git status --short` and `git diff --cached --name-only` before committing. The [ignore rules](.gitignore) exclude local secrets, databases, dependencies and build output.
