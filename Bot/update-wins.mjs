/**
 * Reads Gamba's newest winning slips off their pictures and adds them to the
 * recent wins in Frontend/src/data/record.json. Run it after update-record.mjs.
 *
 *   node --env-file=.env Bot/update-wins.mjs
 *
 * Needs DISCORD_TOKEN. Each slip is read twice, the second time slightly
 * tilted, and only counts when both readings are the same bet. The logs are
 * public, so no slip is quoted.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { readImages } from "./ocr.mjs";
import { buildRecord } from "./record.mjs";
import { gambaWins, keepWins, parseSlip, sameSlip, slipPosts } from "./slips.mjs";
import { readGambaPosts, request } from "./sources.mjs";

const OUT = new URL("../Frontend/src/data/record.json", import.meta.url);

const WINS_CHANNEL = "1417389004290129920";
// Gamba's football and basketball picks, where wins are posted as "cash ..."
const PICK_CHANNELS = ["1414467823564226601", "1428837124261543976"];
const DAYS = 30;
const MAX_SLIPS = 40;

// The text reader can hang instead of failing
setTimeout(() => {
  console.log("::warning::Reading the slips took too long, so Gamba's wins were left as they are.");
  process.exit(1);
}, 180_000).unref();

// Discord ids start with the time they were made
const since = String(BigInt(Date.now() - DAYS * 86_400_000 - 1_420_070_400_000) << 22n);
const posts = [];
for (const channel of [WINS_CHANNEL, ...PICK_CHANNELS]) posts.push(...(await readGambaPosts(channel, since)));

const pictures = slipPosts(posts, WINS_CHANNEL)
  .flatMap((p) => p.images.map((image) => ({ at: p.at, later: p.channel === WINS_CHANNEL, image })))
  .sort((a, b) => b.at.localeCompare(a.at))
  .slice(0, MAX_SLIPS);
const files = await Promise.all(
  pictures.map(async ({ image }) => ({
    data: await request("A slip picture", image.url, {}, 3, (res) => res.arrayBuffer().then(Buffer.from)),
    width: image.width,
    height: image.height,
  })),
);

const parse = ({ text, aside }) => parseSlip(text, aside);
const first = (await readImages(files))
  .map((read, i) => ({ ...pictures[i], file: files[i], slip: parse(read) }))
  .filter((r) => r.slip);
const second = await readImages(first.map((r) => r.file), { tilt: true });
const agreed = first.filter((r, i) => sameSlip(r.slip, parse(second[i])));

const record = JSON.parse(readFileSync(OUT, "utf8"));
const others = record.recentWins.filter((win) => win.capper !== "gamba");
const published = record.recentWins.filter((win) => win.capper === "gamba");
// "accept" on the workflow also drops wins whose post was deleted
const wins = keepWins(gambaWins(agreed), process.env.ACCEPT === "true" ? [] : published);

const { runaans, gamba } = record.cappers;
const next = buildRecord(runaans, gamba, [...others, ...wins]);
if (JSON.stringify(next) !== JSON.stringify(record)) writeFileSync(OUT, `${JSON.stringify(next, null, 2)}\n`);

console.log(`${pictures.length} slip pictures, ${first.length} read, ${agreed.length} read the same twice.`);
if (agreed.length === 0 && pictures.length >= 5) {
  console.log("::warning::None of Gamba's winning slips could be read. The sportsbooks may have changed their look.");
  process.exitCode = 1;
}
