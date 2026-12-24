/** Fetching shared by update-record.mjs and update-wins.mjs. Read only. */

// Only this account's posts count, so nobody else in a channel can move the numbers
const GAMBA_USER = "333386046920458261";

export const need = (name) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not set.`);
  return value;
};

export const request = async (what, url, options = {}, tries = 3, read = (res) => res.json()) => {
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

/** Every post by Gamba in a channel after a message id. */
export const readGambaPosts = async (channel, since) => {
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
