/**
 * Turns the picks sheet and the Gamba recaps into the numbers the site shows.
 *
 * Pure functions only: nothing here touches the network or the disk, so
 * record.test.mjs can cover every rule. update-record.mjs does the fetching.
 */

export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100 + 0;

const DAY = 86_400_000;
const pad = (n) => String(n).padStart(2, "0");

/** "2026-12-24" plus or minus whole days. */
export const addDays = (iso, n) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The calendar day in Toronto for an instant. Late recaps are posted after midnight UTC. */
export const easternDay = (when) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date(when));

const realDate = (y, m, d) => {
  const iso = `${y}-${pad(m)}-${pad(d)}`;
  const t = Date.parse(`${iso}T00:00:00Z`);
  return Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== iso ? null : iso;
};

/** Sheet dates: 12/21/2026, 12/21/26, 12-21-2026 or 2026-12-21. */
export const parseDate = (raw) => {
  const s = String(raw ?? "").trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return realDate(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4}|\d{2})$/);
  return m ? realDate(m[3].length === 2 ? 2000 + +m[3] : +m[3], +m[1], +m[2]) : null;
};

/** "1.50", "2,000", "(1.5)" and "-1.5u" as numbers, or null. */
export const parseUnits = (raw) => {
  let s = String(raw ?? "").replace(/[,uU\s]/g, "").replace("\u2212", "-");
  if (/^\(.*\)$/.test(s)) s = `-${s.slice(1, -1)}`;
  return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
};

/* Runaans: the picks sheet ------------------------------------------------- */

/** The sheet's "Capper" column actually holds the sport, as an emoji. */
const SPORTS = [
  { id: "football", mark: "\u{1F3C8}" },
  { id: "basketball", mark: "\u{1F3C0}" },
  { id: "soccer", mark: "\u26BD" },
];

const sportOf = (cell) => SPORTS.find((s) => cell.includes(s.mark))?.id ?? "other";

/** Columns: date, sport, selection, stake, odds, win, (blank), payout, profit. */
export const parseSheet = (rows, today, firstRow = 12) => {
  const plays = [];
  const problems = [];

  rows.forEach((row, i) => {
    const cell = (n) => String(row[n] ?? "").trim();
    if (!cell(0) || !cell(2)) return;

    const date = parseDate(cell(0));
    if (!date || date > addDays(today, 1)) {
      problems.push(`Sheet row ${firstRow + i} has a date that can't be right, so it was left out.`);
      return;
    }

    const profit = parseUnits(cell(8));
    const mark = cell(5).toUpperCase();
    let result = ["W", "L", "P"].includes(mark) ? mark : null;
    if (!result && profit) result = profit > 0 ? "W" : "L";
    // No result and no profit yet: the play is still open.
    if (!result) return;

    plays.push({ date, sport: sportOf(cell(1)), pick: cell(2), odds: cell(4), result, profit: profit ?? 0 });
  });

  return { plays, problems };
};

const sum = (list) => round2(list.reduce((a, p) => a + p.profit, 0));

/** Names like "FD Boosted Play" or "Points Lay" mean nothing to a visitor. */
const isNamedPick = (pick) => /\d|\bATD\b|\bML\b/i.test(pick) && !/boost|\blays?\b|ladder/i.test(pick);

export const runaansRecord = (plays) => {
  const byDay = new Map();
  for (const p of plays) byDay.set(p.date, (byDay.get(p.date) ?? 0) + p.profit);

  const history = {};
  let total = 0;
  for (const day of [...byDay.keys()].sort()) {
    total += byDay.get(day);
    history[day] = round2(total);
  }

  const updated = Object.keys(history).at(-1);
  const inYear = plays.filter((p) => p.date.startsWith(updated.slice(0, 4)));

  return {
    updated,
    plays: plays.length,
    allTime: round2(total),
    month: sum(plays.filter((p) => p.date.startsWith(updated.slice(0, 7)))),
    year: sum(inYear),
    sports: SPORTS.map(({ id }) => {
      const list = inYear.filter((p) => p.sport === id);
      return { id, plays: list.length, wins: list.filter((p) => p.result === "W").length, units: sum(list) };
    }).filter((s) => s.plays > 0),
    history,
  };
};

export const recentWins = (plays, count = 12) =>
  plays
    .map((p, i) => ({ ...p, i }))
    .filter((p) => p.result === "W" && p.profit > 0 && isNamedPick(p.pick))
    .sort((a, b) => b.date.localeCompare(a.date) || b.profit - a.profit || a.i - b.i)
    .slice(0, count)
    .map(({ date, sport, pick, odds, profit }) => ({
      date,
      capper: "runaans",
      sport,
      pick: pick.slice(0, 80),
      ...(/^[+-]\d+$/.test(odds) ? { odds } : {}),
      units: round2(profit),
    }));

/* Gamba: the recaps in the tracker channel --------------------------------- */

const NUM = "([+\\-\\u2212]?\\s*\\d[\\d,]*(?:\\.\\d+)?|[+\\-\\u2212]\\s*\\.\\d+)";
const line = (text, label) => {
  const m = text.match(new RegExp(`${label}\\s*:?\\s*${NUM}\\s*u?\\s*$`, "im"));
  return m ? parseUnits(m[1]) : null;
};

/** Chat in the channel is ignored; anything with a totals line should parse. */
export const looksLikeRecap = (text) => /this (month|year)|all[\s-]*time/i.test(text);

export const parseRecap = (content, postedAt) => {
  const text = String(content).replace(/[*_~`]/g, "");
  const posted = easternDay(postedAt);
  const m = text.match(new RegExp(`^\\s*(\\d{1,2})/(\\d{1,2})/(\\d{2,4})\\s*:?\\s*${NUM}\\s*u?\\s*$`, "m"));
  if (!m) return null;

  // Take the year from the post, not the text: a January recap is easily typed
  // with the old year. A recap is never for a day that hasn't happened yet.
  const y = +posted.slice(0, 4);
  let date = [y, y - 1].map((yr) => realDate(yr, +m[1], +m[2])).find((d) => d && d <= addDays(posted, 1));
  if (!date) return null;
  if (date > posted) date = posted;
  if (date < addDays(posted, -14)) return null;

  const recap = {
    date,
    day: parseUnits(m[4]),
    month: line(text, "this month"),
    year: line(text, "this year"),
    allTime: line(text, "all[\\s-]*time"),
  };
  return Object.values(recap).includes(null) ? null : recap;
};

const agrees = (before, recap) => Math.abs(before + recap.day - recap.allTime) <= 1;

/**
 * Adds every recap since the baseline. A recap counts once its total follows
 * from the one before it. If it doesn't (a typo, or a recap that was never
 * posted), it waits until the next recap carries on from it or it gets fixed.
 */
export const gambaRecord = (baseline, posts) => {
  const problems = [];
  const byDay = new Map();
  let unreadable = null;

  for (const post of [...posts].sort((a, b) => a.at.localeCompare(b.at))) {
    if (!looksLikeRecap(post.content)) continue;
    const recap = parseRecap(post.content, post.at);
    if (recap) {
      byDay.set(recap.date, recap);
      unreadable = null;
    } else {
      unreadable = easternDay(post.at);
    }
  }
  if (unreadable) problems.push(`Gamba's latest recap (posted ${unreadable}) couldn't be read.`);

  const recaps = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
  const history = { ...baseline };
  let prev = Object.values(baseline).at(-1);
  let last = null;

  recaps.forEach((recap, i) => {
    const next = recaps[i + 1];
    if (agrees(prev, recap) || (next && agrees(recap.allTime, next))) {
      history[recap.date] = round2(recap.allTime);
      prev = recap.allTime;
      last = recap;
    } else if (!next) {
      problems.push(`Gamba's ${recap.date} totals don't follow from the recap before, so they're on hold.`);
    }
  });

  if (!last) throw new Error("No usable Gamba recap was found.");

  return {
    record: {
      updated: last.date,
      allTime: round2(last.allTime),
      month: round2(last.month),
      year: round2(last.year),
      history,
    },
    problems,
  };
};

/* Both together ------------------------------------------------------------ */

/**
 * The board runs to the newest day either capper has. A capper whose last
 * result is from an earlier month or year has nothing in the current one yet.
 */
export const buildRecord = (runaans, gamba, wins) => {
  const updated = [runaans.updated, gamba.updated].sort().at(-1);
  const align = (r) => ({
    ...r,
    month: r.updated.slice(0, 7) === updated.slice(0, 7) ? r.month : 0,
    year: r.updated.slice(0, 4) === updated.slice(0, 4) ? r.year : 0,
  });
  return { updated, cappers: { runaans: align(runaans), gamba: align(gamba) }, recentWins: wins };
};

/** Stops a cleared or half loaded sheet from wiping the record. */
export const sheetProblem = (plays, previous) => {
  if (plays.length === 0) return "The picks sheet came back empty.";
  const before = previous?.cappers?.runaans?.plays ?? 0;
  return plays.length < before - 25
    ? `The picks sheet dropped from ${before} settled plays to ${plays.length}.`
    : null;
};
