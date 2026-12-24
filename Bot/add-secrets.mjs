/**
 * One-time setup: copies the three logins the updater needs from the Runaans
 * Bot folder on this PC into this repo's encrypted GitHub secrets. Run it
 * again if a login ever changes. Nothing is printed or written to disk.
 *
 *   node Bot/add-secrets.mjs "../Runaans Bot"
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

const REPO = "Runaans/runaanslocks";
const folder = resolve(process.argv[2] ?? "../Runaans Bot");
const env = parseEnv(readFileSync(resolve(folder, ".env"), "utf8"));

const secrets = {
  DISCORD_TOKEN: env.DISCORD_TOKEN,
  SPREADSHEET_ID: env.SPREADSHEET_ID,
  GOOGLE_CREDENTIALS: readFileSync(resolve(folder, env.GOOGLE_CREDENTIALS_FILE ?? ""), "utf8"),
};

for (const [name, value] of Object.entries(secrets)) {
  if (!value?.trim()) throw new Error(`${name} is missing from ${folder}`);
}
for (const [name, value] of Object.entries(secrets)) {
  const { status } = spawnSync("gh", ["secret", "set", name, "--repo", REPO], {
    input: value.trim(),
    stdio: ["pipe", "inherit", "inherit"],
  });
  if (status !== 0) process.exit(1);
}
console.log("All three are set.");
