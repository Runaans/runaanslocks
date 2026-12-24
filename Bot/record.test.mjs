import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildRecord,
  easternDay,
  gambaRecord,
  looksLikeRecap,
  lostDays,
  lostPlays,
  parseDate,
  parseRecap,
  parseSheet,
  parseUnits,
  recentWins,
  runaansRecord,
} from "./record.mjs";

const row = (date, sport, pick, win, profit, odds = "") => [date, sport, pick, "1.00", odds, win, "", "", profit];
const HEAD = [
  ["Date", "Capper", "Selection", "Stake", "Odds", "Win", "", "Bet Result", ""],
  ["", "", "", "", "", "", "", "Payout", "Profit / Loss"],
];
const sheet = (rows, today = "2026-12-21") => parseSheet([...HEAD, ...rows], today);
const recap = (date, day, month, year, all) =>
  `**${date}: ${day}u**\n**This month: ${month}u**\n**This year: ${year}u**\n**All time: ${all}u**`;
const BASE = { "2026-12-20": 271.23 };

test("dates and units in every style the sheet uses", () => {
  for (const d of ["12/21/2026", "12/21/26", "12-21-2026", "2026-12-21"]) assert.equal(parseDate(d), "2026-12-21");
  for (const d of ["13/45/2026", "2/30/2026", "soon", "", null]) assert.equal(parseDate(d), null);
  assert.equal(parseUnits("(1.5)"), -1.5);
  assert.equal(parseUnits("+2,000.5u"), 2000.5);
  assert.equal(parseUnits("PENDING"), null);
});

test("sheet: settled plays count, open plays and blank rows do not", () => {
  const { plays, problems } = sheet(
    [
      ["", "", "", "", "", "", "", "0.00", "0.00"],
      row("12/20/2026", "🏈", "Olave ATD", "W", "0.50", "+200"),
      row("12/21/2026", "🏀", "Points Lay", "L", "-0.20"),
      row("12/21/2026", "🏀", "Kolek 10+ Points", "", "0.00"),
      row("12/21/2026", "⚽", "Messi 1+ SOT", "", "1.00"),
    ],
  );
  assert.deepEqual(problems, []);
  assert.deepEqual(plays.map((p) => p.result), ["W", "L", "W"]);
  const r = runaansRecord(plays);
  assert.deepEqual(r.history, { "2026-12-20": 0.5, "2026-12-21": 1.3 });
  assert.equal(r.allTime, 1.3);
});

test("sheet: every kind of broken row is reported by number, never by content", () => {
  const good = row("12/21/2026", "🏈", "Olave ATD", "W", "0.50");
  const broken = {
    "date typo": row("12/2x/2026", "🏈", "Secret pick", "L", "-5.00"),
    "date in the future": row("12/21/2062", "🏈", "Secret pick", "W", "1.00"),
    "last year typed in January": row("1/2/2026", "🏈", "Secret pick", "W", "1.00"),
    "no date": row("", "🏈", "Secret pick", "L", "-1.00"),
    "no selection": row("12/21/2026", "🏈", "", "L", "-1.00"),
    "currency profit": row("12/21/2026", "🏈", "Secret pick", "W", "$1.00"),
    "formula error": row("12/21/2026", "🏈", "Secret pick", "L", "#REF!"),
    "open play with a formula error": row("12/21/2026", "🏈", "Secret pick", "", "#REF!"),
    "odd mark": row("12/21/2026", "🏈", "Secret pick", "Won", "1.00"),
    "loss that pays": row("12/21/2026", "🏈", "Secret pick", "L", "1.00"),
    "win that costs": row("12/21/2026", "🏈", "Secret pick", "W", "-1.00"),
  };
  for (const [name, bad] of Object.entries(broken)) {
    const { problems } = sheet([good, bad]);
    assert.equal(problems.length, 1, name);
    assert.match(problems[0], /^Sheet row 13 /, name);
    assert.doesNotMatch(problems[0], /Secret/, name);
  }
});

test("sheet: a moved column or a deleted row above the header is refused", () => {
  const wider = HEAD.map((r) => [...r.slice(0, 6), "", ...r.slice(6)]);
  assert.equal(parseSheet([...wider, row("12/21/2026", "🏈", "Olave ATD", "W", "0.50")], "2026-12-21").problems.length, 1);
  assert.equal(parseSheet([HEAD[1]], "2026-12-21").problems.length, 1);
  assert.equal(parseSheet([], "2026-12-21").problems.length, 1);
});

test("published results can be added to and corrected, not lost", () => {
  const published = { plays: 1780, history: { "2026-12-20": 1, "2026-12-21": 2 } };
  assert.equal(lostDays("Gamba", { history: { ...published.history, "2026-12-22": 3 } }, published), null);
  assert.equal(lostDays("Gamba", { history: { "2026-12-20": 1, "2026-12-21": 5 } }, published), null);
  assert.match(lostDays("Gamba", { history: { "2026-12-20": 1 } }, published), /2026-12-21/);
  assert.equal(lostPlays({ plays: 1779 }, published), null);
  assert.ok(lostPlays({ plays: 1770 }, published));
  assert.equal(lostDays("Gamba", { history: {} }, undefined), null);
});

test("recent wins: newest first, biggest first, only picks with a real name", () => {
  const { plays } = sheet(
    [
      row("12/19/2026", "🏈", "Shakir 5+ Receptions", "W", "1.00", "+100"),
      row("12/20/2026", "🏈", "Olave ATD", "W", "0.50", "+200"),
      row("12/20/2026", "🏈", "Gibbs Over 84.5 Rushing Yards", "W", "1.00", "-115"),
      row("12/20/2026", "🏈", "FD Boosted Play", "W", "2.41", "+964"),
      row("12/20/2026", "🏈", "Tucker Over 76.5 RR", "L", "-1.13"),
    ],
  );
  assert.deepEqual(recentWins(plays).map((w) => w.pick), [
    "Gibbs Over 84.5 Rushing Yards",
    "Olave ATD",
    "Shakir 5+ Receptions",
  ]);
});

test("recent wins: both cappers together, newest first, then biggest", () => {
  const r = { updated: "2026-12-21", month: 0, year: 0, allTime: 1 };
  const win = (capper, date, units) => ({ capper, date, units });
  const wins = [win("runaans", "2026-12-21", 1), win("runaans", "2026-12-20", 1), win("gamba", "2026-12-22", 7.9), win("gamba", "2026-12-20", 1.99)];
  assert.deepEqual(buildRecord(r, r, wins).recentWins.map((w) => w.units), [7.9, 1, 1.99, 1]);
});

test("recap: a late post keeps the day it is about", () => {
  const at = "2026-12-24T05:33:00Z";
  assert.equal(easternDay(at), "2026-12-24");
  assert.deepEqual(parseRecap(recap("12/23/2026", "+5.21", "+69.60", "+270.28", "+280.54"), at), {
    date: "2026-12-23", day: 5.21, month: 69.6, year: 270.28, allTime: 280.54,
  });
});

test("recap: the wrong year in January, and a date that hasn't happened", () => {
  assert.equal(parseRecap(recap("1/2/2026", "+1", "+1", "+1", "+282"), "2027-01-03T05:00:00Z").date, "2027-01-02");
  assert.equal(parseRecap(recap("12/31/2026", "+1", "+1", "+1", "+282"), "2027-01-01T06:00:00Z").date, "2026-12-31");
  assert.equal(parseRecap(recap("9/29/2026", "-5.3", "+1", "+1", "+59.6"), "2026-09-29T03:10:00Z").date, "2026-09-28");
  assert.equal(parseRecap(recap("6/2/2026", "+1", "+1", "+1", "+282"), "2026-12-24T05:00:00Z"), null);
});

test("recap: chat is ignored, a broken recap is not", () => {
  assert.equal(looksLikeRecap("nice hit tonight +12u"), false);
  assert.equal(looksLikeRecap("This year +200"), true);
  assert.equal(parseRecap("12/23/2026: +5.21u\nThis month: +69.60u", "2026-12-24T05:00:00Z"), null);
});

test("gamba: a normal run extends the baseline", () => {
  const { record, problems } = gambaRecord(BASE, [
    { at: "2026-12-23T09:09:00Z", content: recap("12/22/2026", "+13.50", "+64.39", "+265.07", "+275.33") },
    { at: "2026-12-22T06:05:00Z", content: recap("12/21/2026", "-9.40", "+50.89", "+251.57", "+261.83") },
  ]);
  assert.deepEqual(problems, []);
  assert.deepEqual(record.history, { ...BASE, "2026-12-21": 261.83, "2026-12-22": 275.33 });
  assert.equal(record.month, 64.39);
});

test("gamba: a typo in the newest total is held, then dropped once the next recap lands", () => {
  const good = { at: "2026-12-22T06:00:00Z", content: recap("12/21/2026", "-9.40", "+50.89", "+251.57", "+261.83") };
  const typo = { at: "2026-12-23T06:00:00Z", content: recap("12/22/2026", "+13.50", "+64.39", "+265.07", "+2753.3") };
  const held = gambaRecord(BASE, [good, typo]);
  assert.equal(held.record.allTime, 261.83);
  assert.equal(held.problems.length, 1);

  const next = { at: "2026-12-24T06:00:00Z", content: recap("12/23/2026", "+5.21", "+69.60", "+270.28", "+280.54") };
  const after = { at: "2026-12-25T06:00:00Z", content: recap("12/24/2026", "+1.00", "+70.60", "+271.28", "+281.54") };
  const healed = gambaRecord(BASE, [good, typo, next, after]);
  assert.deepEqual(healed.problems, []);
  assert.equal(healed.record.allTime, 281.54);
  assert.equal(healed.record.history["2026-12-22"], undefined);
});

test("gamba: a wrong month or year total is held too", () => {
  const good = { at: "2026-12-22T06:00:00Z", content: recap("12/21/2026", "-9.40", "+50.89", "+251.57", "+261.83") };
  for (const [month, year] of [["+643.9", "+265.07"], ["+64,39", "+265.07"], ["+64.39", "+365.07"]]) {
    const typo = { at: "2026-12-23T06:00:00Z", content: recap("12/22/2026", "+13.50", month, year, "+275.33") };
    const { record, problems } = gambaRecord(BASE, [good, typo]);
    assert.equal(record.month, 50.89);
    assert.equal(problems.length, 1);
  }
});

test("gamba: a recap posted under an older day can't replace that day", () => {
  const posts = [
    { at: "2026-12-22T06:00:00Z", content: recap("12/21/2026", "-9.40", "+50.89", "+251.57", "+261.83") },
    { at: "2026-12-23T06:00:00Z", content: recap("12/22/2026", "+13.50", "+64.39", "+265.07", "+275.33") },
  ];
  const published = gambaRecord(BASE, posts).record;
  const slip = { at: "2026-12-24T06:00:00Z", content: recap("12/22/2026", "+5.21", "+69.60", "+270.28", "+280.54") };
  assert.ok(lostDays("Gamba", gambaRecord(BASE, [...posts, slip]).record, published));
  // Ten days off reads as a typo instead of touching the 12th
  assert.equal(parseRecap(recap("12/12/2026", "+5.21", "+69.60", "+270.28", "+280.54"), slip.at), null);
});

test("gamba: the month and year start over", () => {
  const { record, problems } = gambaRecord(BASE, [
    { at: "2027-01-01T06:00:00Z", content: recap("12/31/2026", "+1.00", "+61.29", "+261.97", "+272.23") },
    { at: "2027-01-02T06:00:00Z", content: recap("1/1/2027", "-2.00", "-2.00", "-2.00", "+270.23") },
  ]);
  assert.deepEqual(problems, []);
  assert.deepEqual([record.updated, record.month, record.year, record.allTime], ["2027-01-01", -2, -2, 270.23]);
});

test("gamba: an unreadable newest post keeps the last good numbers and says so", () => {
  const { record, problems } = gambaRecord(BASE, [
    { at: "2026-12-22T06:00:00Z", content: recap("12/21/2026", "-9.40", "+50.89", "+251.57", "+261.83") },
    { at: "2026-12-23T06:00:00Z", content: "12/22 up a bunch\nAll time: loads" },
  ]);
  assert.equal(record.allTime, 261.83);
  assert.equal(problems.length, 1);
});

test("new year: last year's month and year totals don't carry over", () => {
  const r = { updated: "2026-12-31", allTime: 70, month: 4, year: 65, history: {} };
  const g = { updated: "2027-01-01", allTime: 282, month: 1, year: 1, history: {} };
  const out = buildRecord(r, g, []);
  assert.equal(out.updated, "2027-01-01");
  assert.deepEqual([out.cappers.runaans.month, out.cappers.runaans.year, out.cappers.runaans.allTime], [0, 0, 70]);
});
