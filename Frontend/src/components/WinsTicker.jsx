import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { accentOf } from "../lib/accents";
import { capperById, formatDate, formatUnits, recentWins } from "../lib/record";
import LiveDot from "./ui/LiveDot";
import SportIcon from "./ui/SportIcon";

const Wins = ({ copy = false }) => (
  <ul
    aria-hidden={copy || undefined}
    className={`flex shrink-0 items-center ${copy ? "motion-reduce:hidden" : ""}`}
  >
    {recentWins.map((w) => (
      <li key={`${w.date}-${w.pick}`} className="flex items-center gap-2.5 px-6 text-sm whitespace-nowrap">
        <span className="text-brand-300">
          <SportIcon sport={w.sport} size={15} />
        </span>
        <span className="font-semibold text-ink">{w.pick}</span>
        <span className="font-display font-bold text-win tabular-nums">{formatUnits(w.units)}</span>
        <span className="flex items-center gap-1.5 text-xs text-ink-subtle">
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${accentOf(capperById[w.capper]).dot}`} />
          {capperById[w.capper].name}
          <span aria-hidden="true">·</span>
          {formatDate(w.date, { month: "short", day: "numeric" })}
        </span>
      </li>
    ))}
  </ul>
);

/** A moving tape of the latest cashed picks, straight under the hero. */
const WinsTicker = () => {
  const [paused, setPaused] = useState(false);
  if (recentWins.length < 4) return null;

  return (
    <section
      aria-label="Latest cashed picks"
      className="relative z-10 flex h-14 items-center border-y border-line bg-surface-1"
    >
      <p className="z-10 flex h-full shrink-0 items-center gap-2.5 border-r border-line bg-surface-1 px-4 text-xs font-bold tracking-[0.14em] text-win uppercase sm:px-6">
        <LiveDot />
        <span className="max-sm:sr-only">Latest wins</span>
      </p>

      <div className="ticker min-w-0 flex-1 overflow-hidden">
        <div className="ticker-track flex w-max" data-paused={paused || undefined}>
          <Wins />
          {/* A second copy, so the loop has no seam */}
          <Wins copy />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? "Play the ticker" : "Pause the ticker"}
        className="z-10 flex h-full w-12 shrink-0 items-center justify-center border-l border-line bg-surface-1 text-ink-subtle transition-colors hover:text-ink motion-reduce:hidden"
      >
        {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </section>
  );
};

export default WinsTicker;
