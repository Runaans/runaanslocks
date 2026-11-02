/**
 * Content shared between more than one surface (a section, a page, and/or the
 * JSON-LD structured data). Keeping it here stops the FAQ copy on the page and
 * the FAQ copy in the schema from drifting apart.
 */

import avatarHayden from "../assets/maks.jpg";
import avatarRaj from "../assets/raj.png";
import avatarAk15 from "../assets/ak15.avif";
import avatarTerry from "../assets/terry.avif";
import avatarHavon from "../assets/havon1.avif";

export const STATS = [
  { id: "cappers", value: 2, label: "Expert cappers", suffix: "" },
  { id: "members", value: 150, label: "Community members", suffix: "+" },
  { id: "units", value: 100, label: "Units won", suffix: "+" },
  { id: "winnings", value: 10000, label: "In member winnings", prefix: "$", suffix: "+", separator: "," },
];

/**
 * Betting record, shown right under the hero. This is the hook of the site.
 *
 * Every number here must come from the real recaps each capper posts in their
 * Discord tracker channel. The combined totals are worked out by adding the
 * cappers together, so only the per-capper numbers need updating.
 *
 * Leave anything unknown as null. Locally (npm run dev) a null shows as "?";
 * on the live site it is hidden, so a missing number never ships as a made-up
 * one.
 */
export const RECORD = {
  // Date of the latest recaps these numbers come from, as "YYYY-MM-DD"
  updated: "2026-11-01",
  // The periods shown for every capper, in this order. Each capper's
  // periods object below needs a value for every id listed here.
  periods: [
    { id: "day", label: "November 1" },
    { id: "month", label: "October" },
    { id: "year", label: "2026 so far" },
  ],
  cappers: [
    {
      id: "runaans",
      name: "Runaans",
      role: "Owner",
      sports: ["Football", "Basketball", "Soccer"],
      accent: "violet",
      allTime: 64.74,
      periods: { day: 2.18, month: 30.76, year: 59.55 },
    },
    {
      id: "gamba",
      name: "Gamba",
      role: "Capper",
      sports: ["Football", "Basketball"],
      accent: "gold",
      allTime: 132.4,
      periods: { day: -8.74, month: 81.52, year: 122.14 },
    },
  ],
  seasons: [
    // Both cappers combined. approx: true shows a whole number ("+78u") for a
    // figure that was only given rounded.
    { id: "nfl", league: "NFL", season: "2026 season", units: 78, approx: true },
  ],
  // Latest cashed picks, newest first. Up to five are shown. tag is a short
  // label such as the league, capper is a capper id from above, odds is optional.
  recentWins: [
    { date: "2026-11-01", capper: "runaans", tag: "NFL", pick: "Bhayshul Tuten Over 61.5 Rushing Yards", units: 1.0 },
    { date: "2026-11-01", capper: "runaans", tag: "NFL", pick: "Garrett Wilson Over 57.5 Rec. Yards", units: 1.0 },
    { date: "2026-11-01", capper: "runaans", tag: "NFL", pick: "Okonkwo 31+ Rec. Yards", units: 1.0 },
    { date: "2026-11-01", capper: "runaans", tag: "NFL", pick: "Makai Lemon Over 43.5 Rec. Yards", units: 1.0 },
  ],
};

export const FEATURES = [
  {
    id: "picks",
    title: "Sharper picks",
    desc: "Every play is backed by matchup analysis, situational trends, and advanced stats, not gut feel.",
    icon: "chart",
    tone: "violet",
  },
  {
    id: "community",
    title: "An active community",
    desc: "150+ bettors trading insights, strategy, and winning tickets in Discord every single day.",
    icon: "users",
    tone: "indigo",
  },
  {
    id: "transparency",
    title: "Full transparency",
    desc: "Wins and losses are both posted. Units, win rate, and history stay public so you can judge us on results.",
    icon: "eye",
    tone: "sky",
  },
  {
    id: "value",
    title: "Consistent value",
    desc: "From player props to game lines, we hunt the spots sportsbooks misprice instead of chasing parlays.",
    icon: "trending",
    tone: "emerald",
  },
];

/**
 * Member reviews. These are the testimonials members left in the Discord.
 * Do not add entries here that were not actually said by a real member.
 */
export const TESTIMONIALS = [
  {
    id: "hayden",
    name: "Hayden Nguyen",
    handle: "Discord member",
    text: "Just joined and up 40 units!!!!",
    img: avatarHayden,
    imgAlt: "Profile photo of Runaans Locks member Hayden Nguyen",
  },
  {
    id: "raj",
    name: "Raj Ferrer",
    handle: "Discord member",
    text: "THE BESTTTTTTTTTTTTTTTTTTT",
    img: avatarRaj,
    imgAlt: "Profile photo of Runaans Locks member Raj Ferrer",
  },
  {
    id: "ak15",
    name: "ak15",
    handle: "Discord member",
    text: "I joined a little over 2 weeks ago and was a bit skeptical over a free server, but this was a hidden blessing.",
    img: avatarAk15,
    imgAlt: "Profile avatar of Runaans Locks member ak15",
  },
  {
    id: "terry",
    name: "TerrySports2000",
    handle: "Discord member",
    text: "Just joined last Sunday and already made 15 units!",
    img: avatarTerry,
    imgAlt: "Profile avatar of Runaans Locks member TerrySports2000",
  },
  {
    id: "havon",
    name: "Havon",
    handle: "Discord member",
    text: "I'll be honest, I didn't expect much from a free Discord at first. Usually those kinds of servers are hit or miss, but this one completely proved me wrong.",
    img: avatarHavon,
    imgAlt: "Profile avatar of Runaans Locks member Havon",
  },
];

export const PRICING_PLANS = [
  {
    id: "free",
    title: "Free",
    price: "$0",
    period: "forever",
    summary: "Everything you need to start tailing today.",
    featured: true,
    cta: "Join free on Discord",
    features: [
      "Free picks posted every day",
      "Full access to the community Discord",
      "Betting discussion, insights, and recaps",
      "No card required",
    ],
  },
  {
    id: "monthly",
    title: "Monthly",
    price: "$4.99",
    period: "per month",
    summary: "Premium channels for members who want the deep dives.",
    comingSoon: true,
    cta: "Coming soon",
    features: [
      "Premium picks and deeper analysis",
      "Exclusive Discord channels",
      "Full player prop coverage",
      "Everything in Free",
    ],
  },
  {
    id: "yearly",
    title: "Yearly",
    price: "$49.99",
    period: "per year",
    summary: "The same premium access at two months free.",
    comingSoon: true,
    cta: "Coming soon",
    features: [
      "Best value for long-term members",
      "All premium monthly features",
      "Priority access to future perks",
      "Everything in Monthly",
    ],
  },
];

/**
 * FAQ copy. Also compiled into FAQPage structured data, so keep answers
 * self-contained and free of markup.
 */
export const FAQS = [
  {
    q: "What is Runaans Locks?",
    a: "Runaans Locks is a sports betting community focused on sharp, data-driven picks and long-term profitability. We're built around disciplined unit tracking and transparent recaps. Every result gets posted, wins and losses alike.",
  },
  {
    q: "Is it really free to join?",
    a: "Yes. The free tier gives you daily picks and full access to the community Discord with no card required. Paid tiers with premium channels are planned, but the free server isn't going anywhere.",
  },
  {
    q: "How do I join?",
    a: "Click any \"Join free\" button on this site. You'll be taken to our Whop page and granted instant access to the Discord server. It takes under a minute.",
  },
  {
    q: "Where and how often are picks posted?",
    a: "Picks go up every day, posted by our cappers before games start across the major leagues. Each capper has their own Discord channel, so you can choose exactly who you want to tail.",
  },
  {
    q: "Which sportsbooks do you use?",
    a: "Most slips are built with the major books in mind: FanDuel, DraftKings, BetMGM, ESPN Bet, and Bet365. Most picks are available on other books too, though lines and availability vary by market.",
  },
  {
    q: "Do you guarantee wins?",
    a: "No, and you should be sceptical of anyone who does. Sports betting carries real risk and losing stretches are part of it. We focus on finding value and staying disciplined over a long sample, never on guaranteed outcomes. Only bet what you can afford to lose.",
  },
  {
    q: "How fast do you respond to questions?",
    a: "We reply to every message within 24 hours, whether you reach us in the Discord or through our social channels.",
  },
];
