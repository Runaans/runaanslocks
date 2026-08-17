# Runaans Locks

Monorepo for [runaanslocks.com](https://runaanslocks.com) — a sports betting
community offering free daily data-driven picks and transparent unit tracking.

## Layout

| Path        | What it is                                                        |
| ----------- | ----------------------------------------------------------------- |
| `Frontend/` | React 19 + Vite + Tailwind v4 marketing site. Deployed on Vercel.  |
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

- `src/lib/site.js` — domain, socials, navigation, and the response-time
  promise. Change these here; nothing else hardcodes them.
- `src/lib/content.js` — copy shared between the page and the structured data
  (features, reviews, pricing, FAQ, case studies).
- `src/components/Seo.jsx` — per-route title, description, canonical, social
  card, and JSON-LD.
- `vercel.json` — SPA rewrites and security headers (HSTS, CSP, and friends).
  The CSP allows only same-origin scripts plus Vercel Analytics; adding a pixel,
  chat widget, or embed means adding its origin here.

`VITE_BASE_PATH` overrides the base path and defaults to `/`. Set it only when
deploying under a sub-path.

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
| `NODE_ENV`        | —                                                                          | `production` enables HSTS        |

The service intentionally has no auth, upload, payment, or LLM routes. The
header comment in `server.js` records which security controls are therefore
absent and what each one needs when the feature that requires it lands.
