import { useEffect } from "react";
import { SITE, absoluteUrl } from "../lib/site";

/**
 * Per-route document head management. Written by hand rather than pulling in a
 * helmet dependency: the surface is small (title, description, canonical,
 * social cards, JSON-LD) and every tag it owns is tagged with data-seo so it can
 * be cleaned up on navigation without touching the static tags in index.html.
 */

const OWNED = "data-seo";

const upsertMeta = (selector, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(OWNED, "");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
};

const upsertLink = (rel, href) => {
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    el.setAttribute(OWNED, "");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
};

const Seo = ({
  title,
  description = SITE.description,
  path = "/",
  image = "/og-image.png",
  imageAlt = `${SITE.name} — ${SITE.tagline}`,
  noindex = false,
  schema,
}) => {
  // Full title shown in the tab and in search results
  const fullTitle = title ? `${title} | ${SITE.name}` : `${SITE.name} | ${SITE.tagline}`;
  const canonical = absoluteUrl(path);
  const imageUrl = image.startsWith("http") ? image : absoluteUrl(image);
  const schemaJson = schema ? JSON.stringify(schema) : null;

  useEffect(() => {
    document.title = fullTitle;

    upsertMeta('meta[name="description"]', { name: "description", content: description });
    upsertMeta('meta[name="robots"]', {
      name: "robots",
      content: noindex ? "noindex, follow" : "index, follow, max-image-preview:large",
    });
    upsertLink("canonical", canonical);

    upsertMeta('meta[property="og:type"]', { property: "og:type", content: "website" });
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name", content: SITE.name });
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: fullTitle });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: canonical });
    upsertMeta('meta[property="og:image"]', { property: "og:image", content: imageUrl });
    upsertMeta('meta[property="og:image:width"]', { property: "og:image:width", content: "1200" });
    upsertMeta('meta[property="og:image:height"]', { property: "og:image:height", content: "630" });
    upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt", content: imageAlt });

    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card", content: "summary_large_image" });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: fullTitle });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: imageUrl });
    upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt", content: imageAlt });
  }, [fullTitle, description, canonical, imageUrl, imageAlt, noindex]);

  // Page-scoped structured data (breadcrumbs, FAQ, …). Sitewide Organization
  // and WebSite schema lives statically in index.html so crawlers see it first.
  useEffect(() => {
    if (!schemaJson) return undefined;

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute(OWNED, "page");
    script.textContent = schemaJson;
    document.head.appendChild(script);

    return () => script.remove();
  }, [schemaJson]);

  return null;
};

export default Seo;
