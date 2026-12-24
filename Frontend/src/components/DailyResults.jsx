import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { CalendarDays } from "lucide-react";
import { accentOf } from "../lib/accents";
import { dailyResults, formatDate, formatUnits, unitsTone } from "../lib/record";

const played = dailyResults.filter((d) => d.total !== null);
const MAX = Math.max(1, ...played.map((d) => d.total));
const MIN = Math.min(0, ...played.map((d) => d.total));
const SPAN = MAX - MIN;
// Where the zero line sits, as a share of the plot height from the top
const ZERO = (MAX / SPAN) * 100;

const upDays = played.filter((d) => d.total > 0).length;
const downDays = played.filter((d) => d.total < 0).length;

const longDay = (iso) => formatDate(iso, { weekday: "long", month: "short", day: "numeric" });

const describe = (d) =>
  d.total === null
    ? `${longDay(d.day)}: no results`
    : `${longDay(d.day)}: ${formatUnits(d.total)}. ${d.results
        .map((r) => `${r.capper.name} ${formatUnits(r.units)}`)
        .join(", ")}`;

/** Two weeks of results, one bar a day, winning and losing days alike. */
const DailyResults = () => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  const [picked, setPicked] = useState(dailyResults.length - 1);
  const day = dailyResults[picked];

  return (
    <article className="card flex h-full min-w-0 flex-col p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brand-200 uppercase">
          <CalendarDays size={15} aria-hidden="true" />
          Day by day
        </h3>
        <p className="text-xs font-semibold text-ink-subtle">
          Last 14 days: {upDays} up, {downDays} down
        </p>
      </div>

      <div className="mt-5 min-h-[5.5rem]">
        <p className="text-sm font-medium text-ink-muted">{longDay(day.day)}</p>
        {day.total === null ? (
          <p className="mt-1 font-display text-3xl font-extrabold text-ink-subtle">No results</p>
        ) : (
          <>
            <p className={`mt-1 font-display text-3xl font-extrabold tracking-tight tabular-nums ${unitsTone(day.total)}`}>
              {formatUnits(day.total)}
            </p>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
              {day.results.map(({ capper, units }) => (
                <li key={capper.id} className="flex items-center gap-1.5 tabular-nums">
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${accentOf(capper).dot}`} />
                  {capper.name} {formatUnits(units)}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div ref={ref} className="relative mt-5 h-44 lg:h-auto lg:min-h-44 lg:flex-1">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 border-t border-white/25"
          style={{ top: `${ZERO}%` }}
        />
        <ul aria-label="Units won or lost each day" className="flex h-full">
          {dailyResults.map((d, i) => {
            const up = d.total >= 0;
            const height = d.total === null ? 0 : Math.max((Math.abs(d.total) / SPAN) * 100, 1.5);

            return (
              <li key={d.day} className="h-full min-w-0 flex-1">
                <button
                  type="button"
                  aria-label={describe(d)}
                  aria-pressed={i === picked}
                  onClick={() => setPicked(i)}
                  onFocus={() => setPicked(i)}
                  onPointerEnter={() => setPicked(i)}
                  className={`relative block h-full w-full rounded-md transition-colors ${i === picked ? "bg-white/[0.07]" : ""}`}
                >
                  {d.total === null ? (
                    <span
                      className="absolute left-1/2 h-1 w-1 -translate-1/2 rounded-full bg-ink-subtle"
                      style={{ top: `${ZERO}%` }}
                    />
                  ) : (
                    <span
                      className={`day-bar absolute inset-x-[18%] ${up ? "origin-bottom rounded-t bg-win" : "origin-top rounded-b bg-loss"}`}
                      data-seen={seen || undefined}
                      style={{
                        height: `${height}%`,
                        top: `${up ? ZERO - height : ZERO}%`,
                        transitionDelay: `${i * 45}ms`,
                      }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div aria-hidden="true" className="mt-2 flex justify-between text-[0.6875rem] text-ink-subtle">
        <span>{formatDate(dailyResults[0].day, { month: "short", day: "numeric" })}</span>
        <span>{formatDate(dailyResults.at(-1).day, { month: "short", day: "numeric" })}</span>
      </div>
    </article>
  );
};

export default DailyResults;
