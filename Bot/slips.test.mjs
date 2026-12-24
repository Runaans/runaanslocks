import assert from "node:assert/strict";
import { test } from "node:test";
import { readImages } from "./ocr.mjs";
import { gambaWins, keepWins, parseSlip, sameSlip, slipPosts } from "./slips.mjs";

// The layouts and reading mistakes are from real slips. The money is made up.
const FANDUEL = `FANDUEL
SPORTSBOOK
2 leg parlay +573
Lauri Markkanen 4+ Threes, Toumani Camara 4+ Threes AN
j= Lauri Markkanen +144
4+ THREES
LO Toumani Camara +176
$10.00 $67.30
TOTAL WAGER WON ON FANDUEL`;

const DRAFTKINGS = `SRAFTKINGS E THE CROWN IS YOURS
2 Pick Parlay | +397 Won
80+, 80+
Wager: $10.00 CAD | Paid: $49.70 CAD |
— +128 |
. Chris Olave Receiving Yards |`;
const DRAFTKINGS_ASIDE = `rlay | +397
80+
Chris Olave Receiving Yards
NO Saints 3 (
80+
Tee Higgins Receiving Yards
CIN Bengals 7 /`;

const THESCORE = `$10.00 2 Leg Parlay | won J
(™ Share
© Nah’Shon Hyland: 20+ Points +375
Points
@ MIN Timberwolves ~~ 43 28 71 5 76
© Brandin Podziemski: 20+ Points +250
Wager Return
$10.00 $166.25
© $166.25 Returned`;

const BOOSTED = `WON
$10.00 Same Game Parlay
© SAME GAME PARLAY +2600
DJ Moore: 80+ Rec Yards
Rec Yards
Luther Burden lll: 80+ Rec Yards
Rec Yards
© Khalil Shakir: 60+ Rec Yards
Rec Yards
$10.00 $400.00 incl $130.00 Boost
(© $400.00 Returned`;

const pick = (text, aside) => {
  const slip = parseSlip(text, aside);
  return slip && [slip.pick, slip.odds, slip.sport];
};

test("reads each sportsbook", () => {
  assert.deepEqual(pick(FANDUEL), ["Lauri Markkanen, Toumani Camara 4+ Threes", "+573", "basketball"]);
  assert.deepEqual(pick(DRAFTKINGS, DRAFTKINGS_ASIDE), ["Chris Olave, Tee Higgins 80+ Rec Yards", "+397", "football"]);
  assert.deepEqual(pick(THESCORE), ["Nah'Shon Hyland, Brandin Podziemski 20+ Points", "+1563", "basketball"]);
  assert.deepEqual(pick(BOOSTED), ["DJ Moore, Luther Burden III 80+ Rec Yards + Khalil Shakir 60+ Rec Yards", "+3900", "football"]);
});

test("reads single bets", () => {
  assert.deepEqual(
    pick("WON\n$10.00 Straight\n® Chris Rodriguez Jr. +200\nAnytime TD Scorer\n$10.00 $30.00\n©) $30.00 Returned"),
    ["Chris Rodriguez Jr. Anytime TD", "+200", "football"],
  );
  assert.deepEqual(
    pick("$10.00 Straight\n& Rico Dowdle: 60+ Rushing Yards +475\nRushing Yards\n$10.00 $57.50\n(@ $57.50 Returned"),
    ["Rico Dowdle 60+ Rush Yards", "+475", "football"],
  );
  assert.deepEqual(
    pick("ya. Charlie Woerner | +1300 Won |\nAnytime TD Scorer |\nWager: $10.00 CAD | Paid: $140.00 CAD |"),
    ["Charlie Woerner Anytime TD", "+1300", "football"],
  );
});

test("a three word name in a DraftKings touchdown parlay", () => {
  const aside = "Amon-Ra St. Brown\nAnytime TD Scorer\nTrey McBride\nAnytime TD Scorer";
  assert.equal(pick(DRAFTKINGS, aside)[0], "Amon-Ra St. Brown, Trey McBride Anytime TD");
});

test("two readings have to match exactly", () => {
  const good = parseSlip(FANDUEL);
  assert.ok(sameSlip(good, parseSlip(FANDUEL)));
  // The money adds up in both of these, so only a second reading can tell
  assert.equal(sameSlip(good, parseSlip(FANDUEL.replace("Markkanen 4+ Threes", "Markkanen 1+ Threes"))), false);
  assert.equal(sameSlip(parseSlip(DRAFTKINGS, DRAFTKINGS_ASIDE), parseSlip(DRAFTKINGS, DRAFTKINGS_ASIDE.replace("Higgins", "Higglns"))), false);
  assert.equal(sameSlip(good, null), false);
  assert.equal(sameSlip(null, null), false);
});

test("wins already on the site stay when a picture can't be read", () => {
  const win = (date, pick) => ({ date, capper: "gamba", pick, odds: "+573", units: 1 });
  const published = [win("2026-12-23", "A Bee, C Dee 4+ Threes"), win("2026-12-20", "E Eff 20+ Points")];
  assert.deepEqual(keepWins([], published), published);
  const fresh = win("2026-12-24", "G Aitch 5+ Assists");
  assert.deepEqual(keepWins([fresh, win("2026-12-23", "C Dee, A Bee 4+ Threes")], published).map((w) => w.date), ["2026-12-24", "2026-12-23", "2026-12-20"]);
  assert.equal(keepWins([fresh], published, 1)[0], fresh);
});

test("a FanDuel title that wraps, with a boost banner above it", () => {
  const wrapped = `Same Game Parlay” FELT +1604
PROFIT BOOST
Ausar Thompson 8+ Assists, Ausar Thompson 8+ Rebounds, Ausar A
Thompson 5+ Points
@ Ausar Thompson
$10.00 $170.40
TOTAL WAGER WON ON FANDUEL`;
  assert.equal(pick(wrapped)[0], "Ausar Thompson 8+ Assists, 8+ Rebounds, 5+ Points");
  const lostComma = wrapped.replace("8+ Rebounds, Ausar A\nThompson", "8+ Rebounds A\nAusar Thompson");
  assert.equal(parseSlip(lostComma), null);
});

test("anything that doesn't add up is skipped", () => {
  const skipped = {
    "still open": [DRAFTKINGS.replace("Won", "Open").replace("Paid", "To Pay"), DRAFTKINGS_ASIDE],
    "not settled": [FANDUEL.replace("WON ON FANDUEL", "TOTAL PAYOUT")],
    "a misread payout": [FANDUEL.replace("$67.30", "$87.30")],
    "misread odds": [THESCORE.replace("+375", "+875")],
    "a voided leg": [FANDUEL.replace("$67.30", "$24.40")],
    "a leg that can't be read": [THESCORE.replace("Podziemski: 20+", "Podziemski: Z0+")],
    "a DraftKings leg that can't be read": [DRAFTKINGS, DRAFTKINGS_ASIDE.replace("Tee Higgins", "Te3 H")],
    "a name read two ways": [FANDUEL.replace("j= Lauri Markkanen", "j= Lauri Markkanon")],
    "a list cut short": [FANDUEL.replace("Toumani Camara 4+ Threes AN", "Toumani Cam...")],
    "a same game leg with a misread number": [BOOSTED.replace("60+ Rec", "Z0+ Rec")],
    "a same game leg with a misread colon": [BOOSTED.replace("Shakir: 60+", "Shakir; 60+")],
    "a same game leg on the winner": [BOOSTED.replace("DJ Moore", "CHI Bears\nMoneyline\nDJ Moore")],
    "a combined stat": [DRAFTKINGS, DRAFTKINGS_ASIDE.replace("Higgins Receiving Yards", "Higgins Receiving Yards + Rushing Yards")],
    "an icon read as part of a name": [THESCORE.replace("© Nah", "1O Nah")],
    "a first name that can't be read": [THESCORE.replace("Nah’Shon Hyland", "N4h Shon Hyland")],
    "a voided leg with new odds": [`${DRAFTKINGS}\nOne or more legs were voided or pushed.`, DRAFTKINGS_ASIDE],
    "odds a few points off": [FANDUEL.replace("+573", "+576")],
    "a round robin": ["Round Robin (3) 3/3 Settled\n20+, 20+\nWager: $30.00 CAD | Paid: $427.77 CAD", ""],
    "a losing cash out": ["$10.00 Straight\nRico Dowdle: 60+ Rushing Yards +475\n$10.00 $5.00\n$5.00 Returned"],
    chat: ["let's go"],
    nothing: [""],
  };
  for (const [name, [text, aside]] of Object.entries(skipped)) assert.equal(parseSlip(text, aside), null, name);
});

test("wins: units, the night before, and one bet posted twice", () => {
  const swapped = FANDUEL.replace(
    "Lauri Markkanen 4+ Threes, Toumani Camara 4+ Threes",
    "Toumani Camara 4+ Threes, Lauri Markkanen 4+ Threes",
  );
  const wins = gambaWins([
    { at: "2026-12-24T15:00:00Z", slip: parseSlip(swapped) },
    { at: "2026-12-24T06:00:00Z", slip: parseSlip(FANDUEL) },
    { at: "2026-12-20T20:59:00Z", slip: parseSlip(DRAFTKINGS, DRAFTKINGS_ASIDE) },
  ]);
  assert.deepEqual(wins, [
    { date: "2026-12-23", capper: "gamba", sport: "basketball", pick: "Lauri Markkanen, Toumani Camara 4+ Threes", odds: "+573", units: 1.15 },
    { date: "2026-12-20", capper: "gamba", sport: "football", pick: "Chris Olave, Tee Higgins 80+ Rec Yards", odds: "+397", units: 0.79 },
  ]);
});

test("wins: a slip shared the next morning keeps the day it won", () => {
  const dateOf = (at, later) => gambaWins([{ at, later, slip: parseSlip(FANDUEL) }])[0].date;
  assert.equal(dateOf("2026-12-03T15:52:00Z", true), "2026-12-02");
  assert.equal(dateOf("2026-12-14T04:25:00Z", true), "2026-12-13");
  // An early kickoff, cashed live at 9:43am
  assert.equal(dateOf("2026-11-08T14:43:00Z", false), "2026-11-08");
});

test("posts: every winning slip, and only cash posts from the pick channels", () => {
  const post = (id, channel, at, content, images = [{}]) => ({ id, channel, at: `2026-12-24T02:${at}Z`, content, images });
  const posts = [
    post(1, "wins", "00:00", ""),
    post(2, "nba", "10:00", "<@&1> cash the ladder"),
    post(3, "nba", "10:01", ""),
    post(4, "nba", "20:00", ".5 / .5"),
    post(5, "nfl", "10:01", ""),
    post(6, "nba", "30:00", "Even cashout and better odds"),
    post(7, "wins", "40:00", "Yessir", []),
  ];
  assert.deepEqual(slipPosts(posts, "wins").map((p) => p.id), [1, 2, 3]);
});

test("a broken picture is skipped without ending the run", async () => {
  const [bad] = await readImages([{ data: Buffer.from("not a picture"), width: 10, height: 10 }]);
  assert.deepEqual(bad, { text: "", aside: "" });
});
