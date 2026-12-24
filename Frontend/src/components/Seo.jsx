import { useContext, useEffect } from "react";
import { HeadContext, headFor } from "../lib/head";

/** Finds a tag in the head, or adds it when the page came without one. */
const headTag = (selector, tag, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  return el;
};

/**
 * A page's title, description, social card and structured data. The build
 * writes these into the page's own HTML; this keeps them right when a visitor
 * follows a link from one page to another.
 */
const Seo = (props) => {
  const collect = useContext(HeadContext);
  const head = headFor(props);
  collect?.(head);

  const { title, canonical, schema } = head;
  const metas = JSON.stringify(head.metas);

  useEffect(() => {
    document.title = title;
    headTag('link[rel="canonical"]', "link", { rel: "canonical" }).href = canonical;
    JSON.parse(metas).forEach(([attr, name, content]) => {
      headTag(`meta[${attr}="${name}"]`, "meta", { [attr]: name }).content = content;
    });
  }, [title, canonical, metas]);

  // Organization and WebSite data is on every page, in index.html
  useEffect(() => {
    if (!schema) return undefined;
    const script = headTag("script[data-page-schema]", "script", {
      type: "application/ld+json",
      "data-page-schema": "",
    });
    script.textContent = schema;
    return () => script.remove();
  }, [schema]);

  return null;
};

export default Seo;
