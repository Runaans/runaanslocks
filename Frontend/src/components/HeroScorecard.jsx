import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { RECORD } from "../lib/content";
import { isNum, cappers, combined, formatUnits, formatDate } from "../lib/record";
import CapperBadge from "./ui/CapperBadge";

/**
 * The record, pulled up into the hero so the first screen already answers
 * "do these guys actually win?". Renders nothing until the numbers are real.
 */
const HeroScorecard = ({ className = "" }) => {
  if (!isNum(combined.allTime) || !cappers.every((c) => isNum(c.allTime))) return null;

  const year = RECORD.periods.find((p) => p.id === "year");
  const yearUnits = year ? combined.periods[year.id] : null;
  const updated = formatDate(RECORD.updated, { month: "short", day: "numeric" });

  return (
    <aside aria-label="Track record summary" className={`relative ${className}`}>
      {/* Halo behind the card */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-500/35 via-brand-700/10 to-win/15 blur-2xl"
      />

      <div className="rounded-3xl bg-gradient-to-br from-brand-300/50 via-white/10 to-brand-700/40 p-px shadow-lift">
        <div className="rounded-[calc(1.5rem-1px)] bg-surface-1/85 p-6 backdrop-blur-xl sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <p className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brand-200 uppercase">
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-win opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-win" />
              </span>
              Track record
            </p>
            {updated && (
              <p className="text-xs font-medium text-ink-subtle">Updated {updated}</p>
            )}
          </div>

          <p className="mt-6 text-sm font-medium text-ink-muted">All-time units</p>
          <p className="mt-1 font-display text-6xl leading-none font-extrabold tracking-tight text-win tabular-nums">
            {formatUnits(combined.allTime)}
          </p>

          <ul className="mt-6 flex flex-col gap-2.5">
            {cappers.map((capper) => (
              <li
                key={capper.id}
                className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-3.5 py-3 ring-1 ring-line"
              >
                <CapperBadge capper={capper} />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-ink">{capper.name}</span>
                  <span className="block text-xs text-ink-subtle">{capper.role}</span>
                </span>
                <span className="font-display text-lg font-bold text-win tabular-nums">
                  {formatUnits(capper.allTime)}
                </span>
              </li>
            ))}
          </ul>

          {isNum(yearUnits) && (
            <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-line pt-5 text-sm">
              <span className="font-medium text-ink-muted">{year.label}</span>
              <span className="font-display text-lg font-bold text-win tabular-nums">
                {formatUnits(yearUnits)}
              </span>
            </p>
          )}

          <Link
            to="/#results"
            className="group mt-5 flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold text-brand-200 ring-1 ring-brand-400/25 transition-colors hover:bg-brand-500/10 hover:text-brand-100"
          >
            See the full record
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default HeroScorecard;
