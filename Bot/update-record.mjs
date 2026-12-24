/**
 * Reads the latest results and rewrites Frontend/src/data/record.json.
 * Runs on a schedule from .github/workflows/update-record.yml.
 *
 *   node --env-file=.env Bot/update-record.mjs
 *
 * Needs DISCORD_TOKEN, SPREADSHEET_ID and either GOOGLE_CREDENTIALS (the
 * service account JSON itself) or GOOGLE_CREDENTIALS_FILE (a path to it).
 * It only ever reads from the sheet and Discord.
 *
 * Gamba's wins come from the slip pictures. ocr.mjs reads them on this machine
 * and slips.mjs decides which ones count.
 *
 * If a source can't be read, or something in it doesn't add up, that capper
 * keeps the numbers already on the site and the run reports a problem. This
 * repo's logs are public, so nothing from the sheet itself is printed.
 */
import { createSign } from "node:crypto";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import {
  buildRecord,
  easternDay,
  gambaRecord,
  lostDays,
  lostPlays,
  parseSheet,
  recentWins,
  runaansRecord,
} from "./record.mjs";
import { gambaWins, slipPosts } from "./slips.mjs";

const OUT = new URL("../Frontend/src/data/record.json", import.meta.url);
const BASELINE = new URL("./gamba-baseline.json", import.meta.url);

const SHEET_TAB = "TOKEN PICKS";
const HEADER_ROW = 10;

const GAMBA_CHANNEL = "1414467955546263685";
// Only this account's posts count, so nobody else in the channel can move the numbers
const GAMBA_USER = "333386046920458261";
// The recap for Oct 26, 2026. Everything up to it is in gamba-baseline.json.
const BASELINE_POST = "1564495841149067327";

const WINS_CHANNEL = "1417389004290129920";
// Gamba's football and basketball picks, where wins are posted as "cash ..."
const PICK_CHANNELS = ["1414467823564226601", "1428837124261543976"];
const SLIP_DAYS = 30;
const MAX_SLIPS = 40;

const need = (name) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set.`);
  return value;
};

const request = async (what, url, options = {}, tries = 3, read = (res) => res.json()) => {
  let reason;
  for (let i = 0; i < tries; i++) {
    if (i) await new Promise((r) => setTimeout(r, 2000 * 2 ** i));
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) });
      if (res.ok) return await read(res);
      reason = `answered ${res.status}`;
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) {
      reason = `failed (${e.name})`;
    }
  }
  throw new Error(`${what} ${reason}.`);
};

const googleToken = async () => {
  const raw = process.env.GOOGLE_CREDENTIALS?.trim() || readFileSync(need("GOOGLE_CREDENTIALS_FILE"), "utf8");
  let key;
  try {
    key = JSON.parse(raw);
  } catch {
    // JSON.parse quotes what it choked on, which here would be the key itself
    throw new Error("The Google credentials aren't valid JSON.");
  }
  const now = Math.floor(Date.now() / 1000);
  const encode = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const claim = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: key.client_email,
    scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 600,
  })}`;
  const signature = createSign("RSA-SHA256").update(claim).sign(key.private_key, "base64url");
  const { access_token } = await request("Google sign-in", "https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${claim}.${signature}`,
    }),
  });
  return access_token;
};

const readSheet = async () => {
  const id = need("SPREADSHEET_ID");
  const range = encodeURIComponent(`${SHEET_TAB}!A${HEADER_ROW}:I`);
  const { values = [] } = await request(
    "The picks sheet",
    `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${range}`,
    { headers: { Authorization: `Bearer ${await googleToken()}` } },
  );
  return values;
};

/** Every post by Gamba in a channel after a message id. */
const readGambaPosts = async (channel, since) => {
  const headers = {
    Authorization: `Bot ${need("DISCORD_TOKEN")}`,
    "User-Agent": "DiscordBot (https://runaanslocks.com, 1.0)",
  };
  const posts = [];
  let after = since;
  for (;;) {
    const page = await request(
      "Discord",
      `https://discord.com/api/v10/channels/${channel}/messages?limit=100&after=${after}`,
      { headers },
    );
    posts.push(
      ...page
        .filter((m) => m.author.id === GAMBA_USER)
        .map((m) => ({
          at: m.timestamp,
          channel,
          content: m.content,
          images: m.attachments.filter((a) => /^image\/(png|jpeg|webp)$/.test(a.content_type) && a.size < 10_000_000),
        })),
    );
    if (page.length < 100) return posts;
    after = page.map((m) => m.id).reduce((a, b) => (BigInt(a) > BigInt(b) ? a : b));
  }
};

/** The newest winning slips, read off their pictures. */
const readGambaWins = async () => {
  // Discord ids start with the time they were made
  const since = String(BigInt(Date.now() - SLIP_DAYS * 86_400_000 - 1_420_070_400_000) << 22n);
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

  // Loaded here so a problem with it can only cost the wins, not the record
  const { readImages } = await import("./ocr.mjs");
  const texts = await readImages(files);
  const wins = gambaWins(pictures.map(({ at, later }, i) => ({ at, later, ...texts[i] })));
  console.log(`Read ${pictures.length} slip pictures, showing ${wins.length} Gamba wins.`);
  if (wins.length === 0 && pictures.length >= 5) {
    throw new Error("None of Gamba's winning slips could be read. The sportsbooks may have changed their look.");
  }
  return wins;
};

// Ticked by hand on the workflow when results were removed on purpose
const accept = process.env.ACCEPT === "true";

const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : null;
const problems = [];

const publishedWins = (capper) => (previous?.recentWins ?? []).filter((w) => w.capper === capper);

const hold = (reason) => {
  if (reason && !accept) throw new Error(reason);
};

/** A source that fails keeps its last published numbers. */
const orPrevious = async (load, fallback) => {
  try {
    return await load();
  } catch (e) {
    problems.push(e.message);
    if (!fallback) throw e;
    return fallback;
  }
};

const runaans = await orPrevious(async () => {
  const { plays, problems: found } = parseSheet(await readSheet(), easternDay(Date.now()), HEADER_ROW);
  // Never publish around a bad row, accepted or not
  if (found.length) throw new Error(found.slice(0, 5).join(" "));
  if (plays.length === 0) throw new Error("The picks sheet came back empty.");
  const next = runaansRecord(plays);
  hold(lostPlays(next, previous?.cappers.runaans));
  hold(lostDays("Runaans", next, previous?.cappers.runaans));
  return { record: next, wins: recentWins(plays) };
}, previous && { record: previous.cappers.runaans, wins: publishedWins("runaans") });

const gamba = await orPrevious(async () => {
  const { record: next, problems: found } = gambaRecord(
    JSON.parse(readFileSync(BASELINE, "utf8")),
    await readGambaPosts(GAMBA_CHANNEL, BASELINE_POST),
  );
  problems.push(...found);
  hold(lostDays("Gamba", next, previous?.cappers.gamba));
  return next;
}, previous?.cappers.gamba);

// Only for show: a slip that can't be read never holds up the units
const slips = await orPrevious(readGambaWins, publishedWins("gamba"));

const record = buildRecord(runaans.record, gamba, [...runaans.wins, ...slips]);
const text = `${JSON.stringify(record, null, 2)}\n`;
const changed = !previous || JSON.stringify(previous) !== JSON.stringify(record);
if (changed) writeFileSync(OUT, text);

const { cappers } = record;
console.log(
  `${changed ? "Updated" : "No change"}: Runaans ${cappers.runaans.allTime}u to ${cappers.runaans.updated}, ` +
    `Gamba ${cappers.gamba.allTime}u to ${cappers.gamba.updated}.`,
);
for (const p of problems) console.log(`::warning::${p}`);

if (process.env.GITHUB_OUTPUT) {
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    `changed=${changed}\nupdated=${record.updated}\nproblems=${problems.length}\n`,
  );
} else if (problems.length) {
  process.exitCode = 1;
}
