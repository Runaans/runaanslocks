/**
 * Turns the text on a sportsbook slip into a win, or null.
 *
 * Pure functions: ocr.mjs reads the picture, this reads the words. Three books
 * are understood: FanDuel, DraftKings and theScore Bet. A slip only counts when
 * it says it won, every leg can be read, and the stake times the printed odds
 * comes to what was paid. The money can't prove a name or a line, so
 * update-wins.mjs also reads each picture twice and drops it if the two differ.
 * Anything unclear is skipped: that costs a win and never invents one.
 */
import { easternDay, newestWins, round2 } from "./record.mjs";

const STATS = {
  points: "Points",
  assists: "Assists",
  rebounds: "Rebounds",
  threes: "Threes",
  "threes made": "Threes",
  steals: "Steals",
  blocks: "Blocks",
  "rec yards": "Rec Yards",
  "receiving yards": "Rec Yards",
  "rush yards": "Rush Yards",
  "rushing yards": "Rush Yards",
  "pass yards": "Pass Yards",
  "passing yards": "Pass Yards",
  receptions: "Receptions",
};
const TD = "Anytime TD";
const FOOTBALL = /Yards|Receptions|TD/;

const STAT = Object.keys(STATS)
  .sort((a, b) => b.length - a.length)
  .join("|");
const statOf = (raw) => STATS[raw.toLowerCase()];
const STAT_ANY_CASE = STAT.replace(/[a-z]/g, (c) => `[${c}${c.toUpperCase()}]`);

// "Nah'Shon Hyland", "DJ Moore", "Darius Acuff Jr.", and "Luther Burden lll",
// which is how the III in a name gets read
const WORD = "\\p{Lu}[\\p{L}'\\u2019.\\-]*";
const NAME = `${WORD}(?: ${WORD}){1,2}?(?: (?:Jr\\.?|Sr\\.?|[lI1]{2,3}|IV))?`;
const ODDS = "[+\\-]\\d{3,6}";
// An icon beside a name can leave a few marks in front, but never a digit or a capital
const START = "^(?:[^\\p{Lu}\\d]* )?";
// Nothing but marks may follow, or "Points + Rebounds" would pass as "Points"
const END = "(?=[^\\p{L}\\d+]*$)";
const MONEY = "\\$ ?([\\d,]+\\.?\\d{2})\\b";
const OTHER_LEG = /money ?line|spread|total|handicap|\b(?:over|under)\b/i;
const SCORER = /^any ?time (?:td|touchdown) scorer/i;

// A lost decimal point is put back. The odds check settles whether that was right.
const money = (s) => {
  const digits = s.replace(/,/g, "");
  return digits.includes(".") ? Number(digits) : Number(digits) / 100;
};

const cleanName = (name) =>
  name.replace(/\u2019/g, "'").replace(/ [lI1]{2,3}$/, (m) => ` ${"I".repeat(m.length - 1)}`);

const prop = (name, number, stat) => ({ name: cleanName(name), what: `${Number(number)}+ ${statOf(stat)}` });
const scorer = (name) => ({ name: cleanName(name), what: TD });

const match = (text, pattern) => text?.match(new RegExp(pattern, "u")) ?? null;

const linesOf = (text) =>
  (text ?? "")
    .split("\n")
    .map((l) => l.replace(/[|{}]/g, " ").replace(/\s+/g, " ").trim())
    .filter(Boolean);

const oddsIn = (line) => (line?.match(/[+-]\d{3,6}\b/g) ?? []).map(Number);
const decimal = (odds) => (odds > 0 ? 1 + odds / 100 : 1 + 100 / -odds);

const legCount = (line) => Number(line?.match(/\b(\d{1,2}) (?:leg|pick) parlay/i)?.[1] ?? 0);

/** Lists every leg under the title: "Trae Young 4+ Threes, Dillon Brooks 4+ Threes". */
const fanduel = (text, lines) => {
  const end = lines.findIndex((l) => /won on fanduel/i.test(l));
  const head = lines.findIndex((l) => /leg parlay|same game parlay/i.test(l));
  if (end < 0 || head < 0) return null;
  const amounts = lines.slice(head, end).map((l) => match(l, `${MONEY} .*?${MONEY}`)).findLast(Boolean);
  if (!amounts) return null;

  const under = lines.slice(head + 1, end).filter((l) => !/profit boost/i.test(l));
  // The arrow that folds the slip is read as a stray letter or two
  under[0] = under[0]?.replace(/ [A-Za-z~^]{1,2}$/, "");
  for (const take of [1, 2, 3]) {
    const legs = under
      .slice(0, take)
      .join(" ")
      .replace(new RegExp(`Yards ${NAME} - Alt (Receiving|Rushing|Passing) Yds`, "gu"), "$1 Yards")
      .split(/, */)
      .map((part) => {
        const m = match(part, `^(${NAME}) (\\d{1,3})\\+ (${STAT_ANY_CASE})$`);
        // Each player is named again further down, so a misread name shows
        return m && text.split(m[1]).length > 2 ? prop(m[1], m[2], m[3]) : null;
      });
    if (legs.every(Boolean)) {
      // A list that carries on below, with the comma between lost
      if (match(under[take], "\\p{L} \\d{1,3}\\+ \\p{Lu}\\p{Ll}")) return null;
      return { wager: amounts[1], paid: amounts[2], legs, expect: legCount(lines[head]), odds: oddsIn(lines[head]) };
    }
  }
  return null;
};

/** "15+" with "Aday Mara Points" on the line below, for each leg. */
const draftkings = (text, lines, aside) => {
  const amounts = match(text, `Wager: *${MONEY}[^$]*Paid: *${MONEY}`);
  const head = lines.findIndex((l) => /\bwon\b/i.test(l) && oddsIn(l).length > 0);
  if (!amounts || head < 0) return null;
  const slip = { wager: amounts[1], paid: amounts[2], odds: oddsIn(lines[head]) };

  if (!/parlay/i.test(lines[head])) {
    const name = match(lines[head], `${START}(${NAME}) ${ODDS}`);
    return name && SCORER.test(lines[head + 1]) ? { ...slip, legs: [scorer(name[1])], expect: 1 } : null;
  }

  // aside is the slip without its left edge, where the ticks and faces are
  const rows = linesOf(aside);
  const legs = rows.flatMap((row, i) => {
    const player = match(row, `^(${NAME}) (${STAT_ANY_CASE})${END}`);
    const number = rows.slice(Math.max(0, i - 2), i).findLast((r) => /^\d{1,3}\+/.test(r));
    if (player && number) return [prop(player[1], parseInt(number, 10), player[2])];
    const name = SCORER.test(row) && match(rows[i - 1], `^(${NAME})${END}`);
    return name ? [scorer(name[1])] : [];
  });
  return { ...slip, legs, expect: legCount(lines[head]) };
};

/** "Amen Thompson: 25+ Points +875", or a name with "Anytime TD Scorer" below. */
const thescore = (text, lines) => {
  const returned = match(text, `${MONEY} Returned`);
  const title = match(text, `${MONEY} (Straight|Same Game Parlay|\\d+ Leg Parlay)`);
  if (!returned || !title) return null;

  const printed = [];
  const legs = lines.flatMap((l, i) => {
    const p = match(l, `${START}(${NAME}): (\\d{1,3})\\+ (${STAT_ANY_CASE})(?: (${ODDS}))?$`);
    if (p) {
      if (p[4]) printed.push(Number(p[4]));
      return [prop(p[1], p[2], p[3])];
    }
    const td = SCORER.test(lines[i + 1] ?? "") && match(l, `${START}(${NAME})(?: (${ODDS}))?$`);
    if (!td) return [];
    if (td[2]) printed.push(Number(td[2]));
    return [scorer(td[1])];
  });

  const sameGame = /same game/i.test(title[2]);
  // Same game parlays have one price. Otherwise the legs multiply together.
  const total = sameGame
    ? oddsIn(lines.find((l) => /^\W*same game parlay [+-]/i.test(l)))
    : printed.length === legs.length
      ? [(printed.reduce((all, o) => all * decimal(o), 1) - 1) * 100]
      : [];
  // A same game parlay never says how many legs it has. Each prop is repeated as
  // a line with only its stat, so a leg that was lost leaves that line behind.
  const statLines = lines.filter((l) => match(l, `^(${STAT_ANY_CASE})$`)).length;
  const props = legs.filter((l) => l.what !== TD).length;
  const unread = lines.some((l) => OTHER_LEG.test(l)) || statLines !== props;
  if (sameGame && (unread || legs.length < 2)) return null;

  const boost = match(text, `incl ${MONEY} Boost`);
  return {
    wager: title[1],
    paid: returned[1],
    boost: boost?.[1],
    legs,
    odds: total,
    expect: /straight/i.test(title[2])
      ? 1
      : legCount(title[2]) || legs.length,
  };
};

/** Says a shared line, or a shared name, only once. */
const describe = (legs) => {
  if (legs.every((l) => l.name === legs[0].name)) return `${legs[0].name} ${legs.map((l) => l.what).join(", ")}`;
  const lines = [...new Set(legs.map((l) => l.what))];
  return lines
    .map((what) => `${legs.filter((l) => l.what === what).map((l) => l.name).join(", ")} ${what}`)
    .join(" + ");
};

/**
 * A won slip as { pick, sport, odds, wager, paid }, or null. text is the whole
 * picture; aside is the same picture without its left edge.
 */
export const parseSlip = (text, aside) => {
  // A voided leg can come with new odds that add up, and it didn't win
  if (/\b(?:void(?:ed)?|push(?:ed)?)\b/i.test(text)) return null;
  const lines = linesOf(text);
  const flat = lines.join("\n");
  const slip = fanduel(flat, lines) ?? draftkings(flat, lines, aside) ?? thescore(flat, lines);
  if (!slip?.legs.length) return null;
  if (slip.expect ? slip.expect !== slip.legs.length : slip.legs.length < 2) return null;

  const wager = money(slip.wager);
  const paid = money(slip.paid);
  const boost = slip.boost ? money(slip.boost) : 0;
  const price = slip.odds.find((o) => Math.abs(wager * decimal(o) + boost - paid) <= wager * 0.012 + 0.01);
  if (!(paid > wager) || price === undefined) return null;

  const back = paid / wager - 1;
  const odds = !boost ? Math.round(price) : back >= 1 ? Math.round(back * 100) : -Math.round(100 / back);
  return {
    pick: describe(slip.legs),
    sport: slip.legs.some((l) => FOOTBALL.test(l.what)) ? "football" : "basketball",
    odds: `${odds > 0 ? "+" : ""}${odds}`,
    wager,
    paid,
  };
};

/** True when two readings of one picture found exactly the same bet. */
export const sameSlip = (a, b) => Boolean(a && b) && JSON.stringify(a) === JSON.stringify(b);

/* From Discord posts to the site ------------------------------------------- */

/**
 * What one unit is on Gamba's slips, in dollars. Checked against the stakes
 * typed on the pick posts in December 2026. If it ever changes, change it here.
 */
const DOLLARS_PER_UNIT = 50;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/**
 * The posts worth reading: everything in the winning slips channel, and in the
 * pick channels a "cash" post plus the pictures sent right after it. Each post
 * is { at, channel, content, images }.
 */
export const slipPosts = (posts, winsChannel) => {
  const cashed = posts.filter((p) => p.channel !== winsChannel && /\bcash\b/i.test(p.content));
  return posts.filter(
    (p) =>
      p.images.length > 0 &&
      (p.channel === winsChannel ||
        cashed.some((c) => {
          const wait = Date.parse(p.at) - Date.parse(c.at);
          return c.channel === p.channel && wait >= 0 && wait <= MINUTE;
        })),
  );
};

/** The same for one bet however its legs are ordered, so it is listed once. */
const betKey = ({ pick, odds }) => `${pick.split(/[ ,+]+/).sort().join(" ")} ${odds}`;

/**
 * Slips that have been read, as wins for the site: newest first, each bet once.
 * later marks a slip from the winning slips channel, where last night's wins
 * can go up the next morning. "Cash" posts go up as the bet hits.
 */
export const gambaWins = (reads, count = 6) => {
  const wins = new Map();
  for (const { at, later, slip } of [...reads].sort((a, b) => a.at.localeCompare(b.at))) {
    if (wins.has(betKey(slip))) continue;
    wins.set(betKey(slip), {
      // Before 6am, or before noon for a later post, it is from the night before
      date: easternDay(Date.parse(at) - (later ? 12 : 6) * HOUR),
      capper: "gamba",
      sport: slip.sport,
      pick: slip.pick,
      odds: slip.odds,
      units: round2((slip.paid - slip.wager) / DOLLARS_PER_UNIT),
    });
  }
  return newestWins([...wins.values()]).slice(0, count);
};

/**
 * Adds new wins to the ones already on the site. A picture that can't be read
 * today doesn't take down a win that was read yesterday.
 */
export const keepWins = (wins, published, count = 6) => {
  const seen = new Set(wins.map(betKey));
  return newestWins([...wins, ...published.filter((w) => !seen.has(betKey(w)))]).slice(0, count);
};
