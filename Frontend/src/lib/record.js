/**
 * Formatting and derived numbers for the betting record in content.js.
 *
 * Unknown values are null. Locally they render as "?" so the gaps are obvious;
 * in a production build anything unknown is dropped instead of shown.
 */
import { RECORD } from "./content";

export const SHOW_PLACEHOLDERS = import.meta.env.DEV;

export const isNum = (v) => typeof v === "number" && Number.isFinite(v);

/** Show a value when it is known, or as a "?" placeholder while developing. */
export const show = (known) => known || SHOW_PLACEHOLDERS;

/** A recent win needs a date, a pick and the units it paid. */
export const isCompleteWin = (w) =>
  Boolean(w) && Boolean(w.date) && Boolean(w.pick) && isNum(w.units);

/** Adds up a list of unit figures, or null if any of them is still unknown. */
const sum = (values) =>
  values.length > 0 && values.every(isNum)
    ? Math.round(values.reduce((a, b) => a + b, 0) * 100) / 100
    : null;

/** Cappers with a known all-time figure (or every capper, while developing). */
export const cappers = RECORD.cappers.filter((c) => show(isNum(c.allTime)));

export const capperById = Object.fromEntries(RECORD.cappers.map((c) => [c.id, c]));

/** Every capper added together, so the combined numbers can never drift. */
export const combined = {
  allTime: sum(RECORD.cappers.map((c) => c.allTime)),
  periods: Object.fromEntries(
    RECORD.periods.map((p) => [p.id, sum(RECORD.cappers.map((c) => c.periods?.[p.id]))]),
  ),
};

/**
 * Each capper's slice of the combined all-time units, as a percentage. Only
 * meaningful while everyone is in profit, so it is null otherwise.
 */
export const shareOf = (capper) =>
  isNum(capper.allTime) && combined.allTime > 0 && RECORD.cappers.every((c) => c.allTime > 0)
    ? (capper.allTime / combined.allTime) * 100
    : null;

/**
 * "+12.50u" / "−3.00u", matching the two decimals the Discord recaps use.
 * A true minus sign so it lines up with the plus. approx drops the decimals
 * for a figure that was only given as a round number.
 */
export const formatUnits = (u, { approx = false } = {}) => {
  if (!isNum(u)) return "?";
  const sign = u > 0 ? "+" : u < 0 ? "−" : "";
  return `${sign}${Math.abs(u).toFixed(approx ? 0 : 2)}u`;
};

/** "2026-10-06" to "Oct 6, 2026". Parsed as a local date so it never shifts a day. */
export const formatDate = (iso, opts = { month: "short", day: "numeric", year: "numeric" }) => {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", opts);
};
