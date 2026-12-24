/**
 * The betting record, ready to show. The numbers come from data/record.json,
 * which the updater in Bot/ rewrites. Never edit that file by hand: the next
 * run would overwrite it.
 */
import data from "../data/record.json";
import { CAPPERS } from "./content";

const round2 = (n) => Math.round(n * 100) / 100;
const sum = (values) => round2(values.reduce((a, b) => a + b, 0));

/** The newest day either capper has a result for, as "YYYY-MM-DD". */
export const UPDATED = data.updated;

/** "2026-10-06" to "Oct 6, 2026". Parsed as a local date so it never shifts a day. */
export const formatDate = (iso, opts = { month: "short", day: "numeric", year: "numeric" }) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", opts);
};

/**
 * "+12.50u" / "−3.00u", matching the two decimals the Discord recaps use.
 * A true minus sign so it lines up with the plus.
 */
export const formatUnits = (u) =>
  `${u > 0 ? "+" : u < 0 ? "−" : ""}${Math.abs(u).toFixed(2)}u`;

/** Green for profit, red for a loss, neutral for a day that broke even. */
export const unitsTone = (u) => (u > 0 ? "text-win" : u < 0 ? "text-loss" : "text-ink-muted");

const lastDays = (count) => {
  const [y, m, d] = UPDATED.split("-").map(Number);
  return Array.from({ length: count }, (_, i) =>
    new Date(Date.UTC(y, m - 1, d - (count - 1 - i))).toISOString().slice(0, 10),
  );
};

/** Units won or lost on each day with a result: the change in the running total. */
const dailyChange = (history) =>
  Object.fromEntries(history.map(([day, total], i) => [day, round2(total - (history[i - 1]?.[1] ?? 0))]));

const WEEK = lastDays(7);

export const PERIODS = [
  { id: "month", label: formatDate(UPDATED, { month: "long" }) },
  { id: "week", label: "Last 7 days" },
  { id: "year", label: `${UPDATED.slice(0, 4)} so far` },
];

export const cappers = CAPPERS.map((capper) => {
  const numbers = data.cappers[capper.id];
  const history = Object.entries(numbers.history);
  const daily = dailyChange(history);

  return {
    ...capper,
    updated: numbers.updated,
    allTime: numbers.allTime,
    history,
    daily,
    periods: {
      week: sum(WEEK.map((day) => daily[day] ?? 0)),
      month: numbers.month,
      year: numbers.year,
    },
  };
});

export const capperById = Object.fromEntries(cappers.map((c) => [c.id, c]));

/** Every capper added together, so the combined numbers can never drift. */
export const combined = {
  allTime: sum(cappers.map((c) => c.allTime)),
  periods: Object.fromEntries(PERIODS.map((p) => [p.id, sum(cappers.map((c) => c.periods[p.id]))])),
};

/** The last two weeks, oldest first. total is null on a day nobody had a result. */
export const dailyResults = lastDays(14).map((day) => {
  const results = cappers
    .filter((c) => c.daily[day] !== undefined)
    .map((c) => ({ capper: c, units: c.daily[day] }));
  return { day, results, total: results.length ? sum(results.map((r) => r.units)) : null };
});

/** The first day with a result. */
export const STARTED = cappers.map((c) => c.history[0][0]).sort()[0];

/**
 * Every month with a result, newest first, and every day in it. units holds each
 * capper's own number, or nothing when they had no result that day or month.
 */
export const months = (() => {
  const byMonth = {};
  cappers.forEach((c) =>
    Object.entries(c.daily).forEach(([day, units]) => {
      const month = (byMonth[day.slice(0, 7)] ??= {});
      (month[day] ??= {})[c.id] = units;
    }),
  );

  return Object.keys(byMonth)
    .sort()
    .reverse()
    .map((id) => {
      const days = Object.keys(byMonth[id])
        .sort()
        .reverse()
        .map((day) => ({ day, units: byMonth[id][day] }));
      const units = Object.fromEntries(
        cappers
          .map((c) => [c.id, days.filter((d) => c.id in d.units).map((d) => d.units[c.id])])
          .filter(([, played]) => played.length)
          .map(([capper, played]) => [capper, sum(played)]),
      );
      return { id, days, units };
    });
})();

/** True when a capper's number for that day is a weekly recap, not one day. */
export const isWeekly = (id, day) => {
  const { weekly } = capperById[id];
  return Boolean(weekly) && day >= weekly.from && day <= weekly.to;
};

/** One capper's biggest and smallest day and month. Weekly recaps aren't days. */
export const highsAndLows = (id) => {
  const played = months.filter((m) => id in m.units);
  const byUnits = (a, b) => b.units[id] - a.units[id];
  const monthsRanked = [...played].sort(byUnits);
  const daysRanked = played.flatMap((m) => m.days.filter((d) => id in d.units && !isWeekly(id, d.day))).sort(byUnits);
  return {
    bestDay: daysRanked[0],
    worstDay: daysRanked.at(-1),
    bestMonth: monthsRanked[0],
    worstMonth: monthsRanked.at(-1),
  };
};

export const recentWins = data.recentWins;
