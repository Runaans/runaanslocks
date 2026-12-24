/**
 * Everything a page puts in its <head>. Used twice: by the build, which writes
 * it into each page's HTML so search engines and link previews see it without
 * running any code, and by components/Seo.jsx when a visitor moves between
 * pages in the browser.
 */
import { createContext } from "react";
import { SITE, absoluteUrl } from "./site";

/** Set only during the build, to collect the head of the page being written. */
export const HeadContext = createContext(null);

export const headFor = ({
  title,
  description = SITE.description,
  path = "/",
  noindex = false,
  schema,
}) => {
  // The name shown in the tab and in search results
  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`;
  const canonical = absoluteUrl(path);
  const image = absoluteUrl("/og-image.jpg");
  const imageAlt = "Runaans Locks logo over a football field at night";

  return {
    title: fullTitle,
    canonical,
    // [attribute, name, content]
    metas: [
      ["name", "description", description],
      ["name", "robots", noindex ? "noindex, follow" : "index, follow, max-image-preview:large"],
      ["property", "og:type", "website"],
      ["property", "og:site_name", SITE.name],
      ["property", "og:title", fullTitle],
      ["property", "og:description", description],
      ["property", "og:url", canonical],
      ["property", "og:image", image],
      ["property", "og:image:width", "1200"],
      ["property", "og:image:height", "630"],
      ["property", "og:image:alt", imageAlt],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:site", "@RunaansLocks"],
      ["name", "twitter:title", fullTitle],
      ["name", "twitter:description", description],
      ["name", "twitter:image", image],
      ["name", "twitter:image:alt", imageAlt],
    ],
    schema: schema ? JSON.stringify(schema).replaceAll("<", "\\u003c") : null,
  };
};

const escape = (text) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

/** The same head as HTML, for the build. */
export const headHtml = ({ title, canonical, metas, schema }) =>
  [
    `<title>${escape(title)}</title>`,
    `<link rel="canonical" href="${escape(canonical)}" />`,
    ...metas.map(([attr, name, content]) => `<meta ${attr}="${name}" content="${escape(content)}" />`),
    schema && `<script type="application/ld+json" data-page-schema>${schema}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
