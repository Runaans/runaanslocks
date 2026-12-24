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
 * Gamba's wins are left as they are. They come from pictures, which
 * update-wins.mjs reads afterwards so that it can never hold up the units.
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
import { need, readGambaPosts, request } from "./sources.mjs";

const OUT = new URL("../Frontend/src/data/record.json", import.meta.url);
const BASELINE = new URL("./gamba-baseline.json", import.meta.url);

const SHEET_TAB = "TOKEN PICKS";
const HEADER_ROW = 10;

const GAMBA_CHANNEL = "1414467955546263685";
// The recap for Oct 26, 2026. Everything up to it is in gamba-baseline.json.
const BASELINE_POST = "1564495841149067327";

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

const record = buildRecord(runaans.record, gamba, [...runaans.wins, ...publishedWins("gamba")]);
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
    `updated=${record.updated}\nproblems=${problems.length}\n`,
  );
} else if (problems.length) {
  process.exitCode = 1;
}
