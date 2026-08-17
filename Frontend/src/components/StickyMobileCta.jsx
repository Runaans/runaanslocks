import { ArrowUpRight } from "lucide-react";
import { SITE } from "../lib/site";
import { useScrolled } from "../hooks/useScrolled";

/**
 * Persistent join bar for small screens, where the header CTA is hidden behind
 * the menu button. Slides in once the reader has moved past the hero so it does
 * not compete with the above-the-fold call to action.
 */
const StickyMobileCta = () => {
  const past = useScrolled(520);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface-0/90 backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
        past ? "translate-y-0" : "translate-y-full"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center gap-3 px-5 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink">Free daily picks</p>
          <p className="truncate text-xs text-ink-subtle">
            Join 150+ members · No card required
          </p>
        </div>

        <a
          href={SITE.joinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-md btn-primary shrink-0"
        >
          Join free
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};

export default StickyMobileCta;
