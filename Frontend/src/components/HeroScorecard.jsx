import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PERIODS, UPDATED, cappers, combined, formatDate, formatUnits, unitsTone } from "../lib/record";
import CapperAvatar from "./ui/CapperAvatar";
import LiveUnits from "./ui/LiveUnits";

const COLUMNS = [...PERIODS, { id: "allTime", label: "All time" }];

/** Short enough for a table head. The year drops out where the card is narrow. */
const HEADS = {
  week: "7 days",
  month: formatDate(UPDATED, { month: "short" }),
  year: UPDATED.slice(0, 4),
  allTime: "All time",
};
const cellClass = (id) => (id === "year" ? "hidden xl:table-cell" : "");

const unitsFor = (record, id) => (id === "allTime" ? record.allTime : record.periods[id]);

/**
 * The record, pulled up into the hero so the first screen already answers
 * "do these guys actually win?". Set out like the standings on a sports page.
 */
const HeroScorecard = ({ className = "" }) => (
  <aside
    aria-label="Track record summary"
    className={`overflow-hidden rounded-xl border border-line-strong bg-surface-1 shadow-lift ${className}`}
  >
    <div className="px-6 pt-6 pb-5">
      <p className="text-sm text-ink-muted">All time, both cappers</p>
      <p className={`mt-2 font-display text-6xl leading-none font-extrabold tracking-tight tabular-nums xl:text-7xl ${unitsTone(combined.allTime)}`}>
        <LiveUnits value={combined.allTime} duration={2.2} />
      </p>
    </div>

    <table className="w-full text-right text-sm tabular-nums">
      <thead>
        <tr className="border-y border-line bg-white/[0.03] text-xs text-ink-subtle">
          <th scope="col" className="py-2 pl-6 text-left font-medium">
            Capper
          </th>
          {COLUMNS.map((c) => (
            <th key={c.id} scope="col" className={`py-2 pl-2 font-medium last:pr-6 ${cellClass(c.id)}`}>
              {HEADS[c.id]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {cappers.map((capper) => (
          <tr key={capper.id} className="border-b border-line">
            <th scope="row" className="py-3 pl-6 text-left">
              <span className="flex items-center gap-2.5 font-semibold text-ink">
                <CapperAvatar capper={capper} />
                {capper.name}
              </span>
            </th>
            {COLUMNS.map((c) => {
              const units = unitsFor(capper, c.id);
              const tone = c.id === "allTime" ? `font-bold ${unitsTone(units)}` : units < 0 ? "text-loss" : "text-ink-muted";

              return (
                <td key={c.id} className={`py-3 pl-2 whitespace-nowrap last:pr-6 ${tone} ${cellClass(c.id)}`}>
                  {formatUnits(units)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>

    <div className="flex items-center justify-between gap-4 px-6 py-4 text-sm">
      <p className="text-ink-subtle">Through {formatDate(UPDATED, { month: "short", day: "numeric" })}</p>
      <Link
        to="/#results"
        className="group inline-flex items-center gap-1.5 font-semibold text-brand-300 transition-colors hover:text-brand-200"
      >
        Full record
        <ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  </aside>
);

export default HeroScorecard;
