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
  { id: "week", label: "Last 7 days" },
  { id: "month", label: formatDate(UPDATED, { month: "long" }) },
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
    sportUnits: numbers.sports ?? [],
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

/**
 * Each capper's slice of the combined all-time units, as a percentage. Only
 * meaningful while everyone is in profit, so it is null otherwise.
 */
export const shareOf = (capper) =>
  cappers.every((c) => c.allTime > 0) ? (capper.allTime / combined.allTime) * 100 : null;

/** The last two weeks, oldest first. total is null on a day nobody had a result. */
export const dailyResults = lastDays(14).map((day) => {
  const results = cappers
    .filter((c) => c.daily[day] !== undefined)
    .map((c) => ({ capper: c, units: c.daily[day] }));
  return { day, results, total: results.length ? sum(results.map((r) => r.units)) : null };
});

export const recentWins = data.recentWins;
