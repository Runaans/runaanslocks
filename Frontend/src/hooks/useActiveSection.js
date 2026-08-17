import { useEffect, useState } from "react";

/**
 * Tracks which of the given section ids is currently in view so the header can
 * show where the reader is. Returns null when no section qualifies (e.g. while
 * the hero is on screen, or on routes that have none of these sections).
 */
export const useActiveSection = (ids, { enabled = true } = {}) => {
  const [active, setActive] = useState(null);
  const key = ids.join("|");

  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return undefined;

    const sections = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!sections.length) return undefined;

    const visible = new Map();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
          else visible.delete(entry.target.id);
        });

        if (!visible.size) {
          setActive(null);
          return;
        }

        // Whichever tracked section occupies the most of the viewport wins.
        const [topId] = [...visible.entries()].sort((a, b) => b[1] - a[1])[0];
        setActive(topId);
      },
      {
        rootMargin: "-45% 0px -45% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [key, enabled]);

  // Gate on read rather than clearing state in the effect: when the hook is
  // disabled there is nothing to observe, so any stale value is meaningless.
  return enabled ? active : null;
};

export default useActiveSection;
