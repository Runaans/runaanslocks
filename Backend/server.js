import express from "express";
import cors from "cors";

/**
 * Runaans Locks API.
 *
 * The site is currently a static marketing front end, so this service exposes
 * no authenticated, stateful, or payment routes. The hardening below is the
 * baseline any future route inherits.
 *
 * Deliberately not implemented, because nothing here needs them yet — add them
 * with the feature that requires them, not before:
 *   - CSRF tokens: no cookie-authenticated, state-changing endpoints exist.
 *     Required as soon as one does (or use SameSite=Strict + a custom header).
 *   - Session/password handling: there are no accounts. If auth is added,
 *     rotate the session on password change, expire reset links (15-30 min,
 *     single use), rate-limit reset requests, and return an identical response
 *     whether or not the account exists so users cannot be enumerated.
 *   - Upload handling: no upload endpoint. If one is added, whitelist MIME
 *     types and extensions, verify magic bytes, and store outside the web root.
 *   - Payments: the Stripe dependency is unused and no checkout exists here.
 *     If added, set prices server-side from a trusted catalogue (never from the
 *     client) and verify webhooks with stripe.webhooks.constructEvent against
 *     the raw request body and the endpoint signing secret.
 *   - LLM features: none. If added, cap per-user spend/requests, treat model
 *     output as untrusted, and never interpolate user text into a system prompt.
 *
 * Directory listing: this service serves no static directories (no
 * express.static), so there is no listing to disable.
 * Default admin route: none exists, and none should be added at a guessable
 * path without authentication.
 */

const app = express();

// Do not advertise the framework
app.disable("x-powered-by");

// Trust the single proxy in front of the app so req.ip is the real client for
// rate limiting. Set PROXY_HOPS to match your deployment; 0 disables it.
app.set("trust proxy", Number(process.env.PROXY_HOPS ?? 1));

const PORT = Number(process.env.PORT ?? 8080);
const IS_PROD = process.env.NODE_ENV === "production";

/* ---------------------------------------------------------------------------
 * CORS — explicit allowlist, no wildcard
 * ------------------------------------------------------------------------- */
const ALLOWED_ORIGINS = (
  process.env.ALLOWED_ORIGINS ??
  "http://localhost:5173,http://localhost:4173,https://runaanslocks.com"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Same-origin and non-browser clients send no Origin header
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept"],
    credentials: false,
    maxAge: 600,
  }),
);

/* ---------------------------------------------------------------------------
 * Security headers
 * ------------------------------------------------------------------------- */
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Cross-Origin-Resource-Policy", "same-site");
  // This service returns JSON only, so it needs no script/style/image sources
  res.setHeader("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");

  // HSTS is only meaningful over TLS, and setting it on plain-HTTP localhost
  // would lock developers out of http://localhost.
  if (IS_PROD) {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }

  next();
});

/* ---------------------------------------------------------------------------
 * Body parsing — capped so a large payload cannot exhaust memory
 * ------------------------------------------------------------------------- */
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: false, limit: "16kb" }));

/* ---------------------------------------------------------------------------
 * Rate limiting — fixed window, in-memory
 *
 * Adequate for a single instance. Move to a shared store (Redis) before running
 * more than one process, otherwise each instance keeps its own counter.
 * ------------------------------------------------------------------------- */
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 100;
const hits = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of hits) {
    if (entry.resetAt <= now) hits.delete(key);
  }
}, RATE_LIMIT_WINDOW_MS).unref();

app.use((req, res, next) => {
  const key = req.ip ?? "unknown";
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  entry.count += 1;

  if (entry.count > RATE_LIMIT_MAX) {
    res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
    return res.status(429).json({ error: "Too many requests" });
  }

  return next();
});

/* ---------------------------------------------------------------------------
 * Routes
 * ------------------------------------------------------------------------- */
app.get("/", (req, res) => {
  res.json({ service: "runaans-locks-api", status: "ok" });
});

app.get("/healthz", (req, res) => {
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

/* ---------------------------------------------------------------------------
 * Error handler — never leak stack traces to the client
 * ------------------------------------------------------------------------- */
// eslint-disable-next-line no-unused-vars -- express identifies error handlers by arity
app.use((err, req, res, next) => {
  if (err?.message === "Origin not allowed by CORS") {
    return res.status(403).json({ error: "Origin not allowed" });
  }

  if (err?.type === "entity.too.large") {
    return res.status(413).json({ error: "Payload too large" });
  }

  console.error("[error]", err?.message ?? err);
  return res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
