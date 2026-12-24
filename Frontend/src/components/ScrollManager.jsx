import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * Client-side routing breaks two browser behaviours we need back:
 *   1. a new route should start at the top of the page, and
 *   2. a `/#section` link arriving from another route should scroll to that
 *      section once it has actually rendered.
 */
const ScrollManager = () => {
  // `key` changes on every navigation, so re-clicking the link you are already
  // on still scrolls back to that section.
  const { pathname, hash, key } = useLocation();
  const firstLoad = useRef(true);

  useEffect(() => {
    const arrived = firstLoad.current;
    firstLoad.current = false;

    if (hash) {
      // Wait a frame so the target section exists before measuring it.
      const id = hash.slice(1);
      const raf = requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: "start" });
      });
      return () => cancelAnimationFrame(raf);
    }

    // The page is readable before this runs, so someone may already have scrolled
    if (arrived) return undefined;

    // "instant" overrides the smooth scroll-behavior set on :root, because a route
    // change should land at the top immediately, not animate there.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    return undefined;
  }, [pathname, hash, key]);

  return null;
};

export default ScrollManager;
