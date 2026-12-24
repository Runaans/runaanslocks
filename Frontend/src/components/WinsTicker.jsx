import { useState } from "react";
import { Pause, Play } from "lucide-react";
import { capperById, formatDate, formatUnits, recentWins } from "../lib/record";
import LiveDot from "./ui/LiveDot";
import SportIcon from "./ui/SportIcon";

const Wins = ({ copy = false }) => (
  <ul
    aria-hidden={copy || undefined}
    className={`flex shrink-0 items-center ${copy ? "motion-reduce:hidden" : ""}`}
  >
    {recentWins.map((w, i) => (
      <li key={`${i}-${w.pick}`} className="flex items-center gap-2.5 px-6 text-sm whitespace-nowrap">
        <span className="text-brand-200">
          <SportIcon sport={w.sport} size={15} />
        </span>
        <span className="font-bold text-white">{w.pick}</span>
        <span className="rounded-md bg-surface-0/75 px-2 py-0.5 font-display font-bold text-win tabular-nums">{formatUnits(w.units)}</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-100">
          {capperById[w.capper].name}
          <span aria-hidden="true">·</span>
          {formatDate(w.date, { month: "short", day: "numeric" })}
        </span>
      </li>
    ))}
  </ul>
);

/** A slanted ribbon of the latest cashed picks, straight under the hero. */
const WinsTicker = () => {
  const [paused, setPaused] = useState(false);
  if (recentWins.length < 4) return null;

  return (
    <section aria-label="Latest cashed picks" className="relative z-10 -my-5 overflow-x-clip py-4">
      <div className="ribbon flex h-14 items-center px-4">
        <p className="z-10 flex h-full shrink-0 items-center gap-2.5 px-4 font-display text-xs font-extrabold tracking-[0.12em] text-white uppercase sm:px-6">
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
          className="z-10 flex h-full w-12 shrink-0 items-center justify-center text-brand-100 transition-colors hover:text-white motion-reduce:hidden"
        >
          {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
        </button>
      </div>
    </section>
  );
};

export default WinsTicker;
