import { ChevronRight } from "lucide-react";
import { cappers, formatDate, formatUnits, isWeekly, months, unitsTone } from "../lib/record";

const total = (units) => Object.values(units).reduce((a, b) => a + b, 0);

const Cell = ({ name, units }) => (
  <span
    className={`block text-right font-display font-bold whitespace-nowrap tabular-nums ${units === undefined ? "text-ink-subtle" : unitsTone(units)}`}
  >
    <span className="sr-only">{name} </span>
    {units === undefined ? (
      <>
        <span aria-hidden="true">·</span>
        <span className="sr-only">no result</span>
      </>
    ) : (
      formatUnits(units)
    )}
  </span>
);

/** Every month, newest first. Each one opens to show its days. */
const RecordTable = ({ only }) => {
  const shown = cappers.filter((c) => !only || c.id === only);
  const played = months.filter((m) => shown.some((c) => c.id in m.units));
  const columns = [
    ...shown.map((c) => ({ id: c.id, name: c.name, of: (units) => units[c.id] })),
    ...(shown.length > 1 ? [{ id: "both", name: "Both", of: total }] : []),
  ];
  const row = `grid items-center gap-x-2 text-sm sm:text-base ${
    only ? "grid-cols-[1fr_auto]" : "grid-cols-[1fr_repeat(3,4.25rem)] sm:grid-cols-[1fr_repeat(3,9rem)]"
  }`;

  return (
    <div className="border-t border-line-strong">
      <div aria-hidden="true" className={`${row} border-b border-line-strong py-3`}>
        <span className="label">Month</span>
        {columns.map((c) => (
          <span key={c.id} className="label text-right">
            {only ? "Units" : c.name}
          </span>
        ))}
      </div>

      {played.map((month, i) => (
        <details key={month.id} open={i === 0} className="group border-b border-line">
          <summary
            className={`${row} cursor-pointer list-none py-4 transition-colors hover:bg-white/[0.04] [&::-webkit-details-marker]:hidden`}
          >
            <span className="flex items-center gap-1.5 font-bold whitespace-nowrap text-ink sm:gap-2">
              <ChevronRight
                size={16}
                aria-hidden="true"
                className="shrink-0 text-brand-400 transition-transform group-open:rotate-90"
              />
              {formatDate(`${month.id}-01`, { month: "short", year: "numeric" })}
            </span>
            {columns.map((c) => (
              <Cell key={c.id} name={c.name} units={c.of(month.units)} />
            ))}
          </summary>

          {shown
            .filter((c) => month.days.some((d) => c.id in d.units && isWeekly(c.id, d.day)))
            .map((c) => (
              <p key={c.id} className="pb-3 pl-[1.375rem] text-sm text-ink-muted sm:pl-6">
                {c.name} posted weekly recaps back then, so each number covers the days since the last one.
              </p>
            ))}

          <ul className="pb-4">
            {month.days
              .filter((d) => shown.some((c) => c.id in d.units))
              .map((d) => (
                <li key={d.day} className={`${row} border-t border-line/60 py-2`}>
                  <span className="pl-[1.375rem] whitespace-nowrap text-ink sm:pl-6">
                    {formatDate(d.day, { weekday: "short", day: "numeric" })}
                  </span>
                  {columns.map((c) => (
                    <Cell key={c.id} name={c.name} units={c.of(d.units)} />
                  ))}
                </li>
              ))}
          </ul>
        </details>
      ))}
    </div>
  );
};

export default RecordTable;
