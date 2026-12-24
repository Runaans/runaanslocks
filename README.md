# Runaans Locks

Monorepo for [runaanslocks.com](https://runaanslocks.com), a sports betting
community offering free daily data-driven picks and transparent unit tracking.

## Layout

| Path        | What it is                                                        |
| ----------- | ----------------------------------------------------------------- |
| `Frontend/` | React 19 + Vite + Tailwind v4 marketing site. Deployed on Vercel.  |
| `Bot/`      | Keeps the units and wins on the site up to date. Runs on GitHub.    |
| `Backend/`  | Express API. Not yet used by the site; see the notes in the file.  |

> **Vercel:** the project's **Root Directory** must be set to `Frontend`, since
> the build lives in that subdirectory rather than at the repo root.

## Frontend

```bash
cd Frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to Frontend/dist
npm run lint
```

Notable files:

- `src/lib/site.js`: domain, socials, navigation, and the response-time
  promise. Change these here; nothing else hardcodes them.
- `src/lib/content.js`: copy shared between the page and the structured data
  (cappers, features, reviews, pricing, FAQ).
- `src/data/record.json`: every unit and win on the site. Written by `Bot/`, so
  never edit it by hand.
- `src/lib/head.js`: per-page title, description, canonical, social card, and
  JSON-LD.
- `prerender.js`: after each build, writes every page in `PAGES` (`src/lib/site.js`)
  as its own HTML file, plus `sitemap.xml`.
- `vercel.json`: clean URLs and security headers (HSTS, CSP, and friends).
  The CSP allows only same-origin scripts plus Vercel Analytics; adding a pixel,
  chat widget, or embed means adding its origin here.

`VITE_BASE_PATH` overrides the base path and defaults to `/`. Set it only when
deploying under a sub-path.

## Record updater

`.github/workflows/update-record.yml` runs `Bot/update-record.mjs` (units) and
then `Bot/update-wins.mjs` (Gamba's slips) every four hours. It reads the picks sheet (Runaans), and the `gamba-tracker` recaps and
winning slip pictures (Gamba), rewrites `Frontend/src/data/record.json`, and commits it when a number
changed. That commit redeploys the site. It only reads from the sheet and
Discord, and it runs on GitHub, so no PC has to be on.

- **Setup, once:** `node Bot/add-secrets.mjs "../Runaans Bot"` copies the three
  logins it needs into the repo's GitHub secrets.
- **Update right now:** Actions tab, "Update record", "Run workflow".
- **When something can't be read** (a typo in a recap, a broken date, a cleared
  sheet) the site keeps the last good numbers, the run fails, and GitHub emails
  the owner. The run names the row or the recap. Fix it and the next run picks
  it up.
- **When results were removed on purpose,** the run holds back too, so an
  accident can't erase history. Run the workflow by hand with "Accept removed
  results" ticked.
- **Gamba's recap format:** `12/23/2026: +5.21u`, then `This month:`,
  `This year:` and `All time:` lines.
- **Gamba's wins:** pictures in `winning-slips`, and pictures posted with the
  word "cash" in his football and basketball channels. The slip has to say it
  won, so a screenshot that still says "Open" is skipped. FanDuel, DraftKings
  and theScore Bet are understood; round robins are not. The pictures are read
  by Tesseract on the GitHub machine, with no key and no cost. Each one is read
  twice, once slightly tilted, and skipped if the two readings differ. To take down a win, delete its
  post, then run the workflow with "Accept removed results" ticked.
- **Unit size:** slips are in dollars, so `DOLLARS_PER_UNIT` in `Bot/slips.mjs`
  turns them into units. Change it if Gamba's unit changes.
- **Tests:** `npm ci --prefix Bot`, then `node --test Bot/record.test.mjs Bot/slips.test.mjs`

Run `git pull` before working on the site, since the updater commits to `main`.

## Backend

```bash
cd Backend
npm install
node server.js   # http://localhost:8080
```

Environment variables:

| Variable          | Default                                                                    | Purpose                          |
| ----------------- | -------------------------------------------------------------------------- | -------------------------------- |
| `PORT`            | `8080`                                                                     | Listen port                      |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:4173,https://runaanslocks.com`     | Comma-separated CORS allowlist   |
| `PROXY_HOPS`      | `1`                                                                        | Trusted proxies, for rate limits |
| `NODE_ENV`        | none                                                                        | `production` enables HSTS        |

The service intentionally has no auth, upload, payment, or LLM routes. The
header comment in `server.js` records which security controls are therefore
absent and what each one needs when the feature that requires it lands.
