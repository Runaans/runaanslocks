import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary";
import { HeadContext, headHtml } from "./lib/head";
import { UPDATED } from "./lib/record";
import { PAGES, absoluteUrl } from "./lib/site";

const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

/** One page as HTML, for the build. Must match the tree in main.jsx. */
const render = (path) => {
  let head = null;
  const body = renderToString(
    <StrictMode>
      <ErrorBoundary>
        <HeadContext value={(h) => (head = h)}>
          <StaticRouter basename={basename || "/"} location={`${basename}${path}`}>
            <App />
          </StaticRouter>
        </HeadContext>
      </ErrorBoundary>
    </StrictMode>,
  );
  return { path, head: headHtml(head), body };
};

/** Every page, plus the one Vercel shows for an address that doesn't exist. */
export const pages = () => [...PAGES.map((p) => p.path), "/404"].map(render);

export const sitemap = () =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...PAGES.filter((p) => !p.noindex).map(
      (p) => `  <url><loc>${absoluteUrl(p.path)}</loc><lastmod>${p.changed ?? UPDATED}</lastmod></url>`,
    ),
    "</urlset>",
    "",
  ].join("\n");
