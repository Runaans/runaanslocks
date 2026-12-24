/**
 * Single source of truth for site-wide constants: URLs, navigation, copy that
 * appears in more than one place, and the values used to build structured data.
 *
 * If the domain, socials, or the response-time promise ever change, change them
 * here. Nothing else hardcodes them.
 */

export const SITE = {
  name: "Runaans Locks",
  shortName: "Runaans Locks",
  // Canonical origin, no trailing slash. Also referenced by public/sitemap.xml
  // and public/robots.txt. Update all three together if the domain changes.
  url: "https://runaanslocks.com",
  tagline: "Your edge in sports betting",
  description:
    "Runaans Locks is a free sports betting community with daily data-driven picks, transparent unit tracking, and 150+ members across the NFL, NBA, MLB and NHL.",
  joinUrl: "https://whop.com/runaans-locks/",
  // How fast members can expect an answer. Surfaced in the contact section
  // and on the thank-you page.
  responsePromise: "We reply to every message within 24 hours.",
  responsePromiseShort: "Replies within 24 hours",
  // Region used for structured data. Update if the operator is based elsewhere.
  region: "ON",
  country: "CA",
  // Leave empty to hide the email contact card. Do not invent an inbox.
  email: "",
  socials: {
    instagram: "https://www.instagram.com/runaanslocks/",
    tiktok: "https://www.tiktok.com/@runaanslocks",
    x: "https://x.com/RunaansLocks",
  },
};

/** Free gambling support for the two countries members are in. */
export const HELPLINES = [
  { name: "ConnexOntario", phone: "1-866-531-2600", where: "Ontario", href: "https://connexontario.ca/" },
  { name: "National Problem Gambling Helpline", phone: "1-800-697-3738", where: "US", href: "https://www.ncpgambling.org/" },
];

export const SOCIAL_LINKS = [
  { key: "instagram", label: "Instagram", href: SITE.socials.instagram },
  { key: "tiktok", label: "TikTok", href: SITE.socials.tiktok },
  { key: "x", label: "X (Twitter)", href: SITE.socials.x },
];

/** In-page sections of the landing page, in document order. */
export const SECTIONS = [
  { id: "features", label: "Features" },
  { id: "reviews", label: "Reviews" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];

/** Primary navigation. Hash links resolve against the home route. */
export const NAV_LINKS = [
  { label: "Results", href: "/#results" },
  { label: "Features", href: "/#features" },
  { label: "Reviews", href: "/#reviews" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

/** Routes included in sitemap.xml. Kept beside the router for easy auditing. */
export const ROUTES = ["/", "/thank-you", "/privacy", "/terms"];

export const absoluteUrl = (path = "/") =>
  `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
