/** Builders for the JSON-LD injected per route by <Seo />. */

import { SITE, absoluteUrl } from "./site";
import { FAQS } from "./content";

export const breadcrumbSchema = (trail) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map((crumb, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: crumb.label,
    item: absoluteUrl(crumb.href),
  })),
});

export const faqSchema = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(({ q, a }) => ({
    "@type": "Question",
    name: q,
    acceptedAnswer: { "@type": "Answer", text: a },
  })),
});

/** Combines several nodes into one @graph so a page emits a single script. */
export const graph = (...nodes) => ({
  "@context": "https://schema.org",
  // The per-node @context is dropped, since the graph carries it for all of them.
  "@graph": nodes.filter(Boolean).map((node) => {
    const copy = { ...node };
    delete copy["@context"];
    return copy;
  }),
});

export const ORGANIZATION_ID = `${SITE.url}/#organization`;
