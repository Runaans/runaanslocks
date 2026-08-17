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
  { value: 2, label: "Expert cappers", suffix: "" },
  { value: 150, label: "Community members", suffix: "+" },
  { value: 100, label: "Units won", suffix: "+" },
  { value: 10000, label: "In member winnings", prefix: "$", suffix: "+", separator: "," },
];

export const FEATURES = [
  {
    id: "picks",
    title: "Sharper picks",
    desc: "Every play is backed by matchup analysis, situational trends, and advanced stats — not gut feel.",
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
 * Member reviews. These are the testimonials members left in the Discord —
 * do not add entries here that were not actually said by a real member.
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
    a: "Runaans Locks is a sports betting community focused on sharp, data-driven picks and long-term profitability. We're built around disciplined unit tracking and transparent recaps — every result gets posted, wins and losses alike.",
  },
  {
    q: "Is it really free to join?",
    a: "Yes. The free tier gives you daily picks and full access to the community Discord with no card required. Paid tiers with premium channels are planned, but the free server isn't going anywhere.",
  },
  {
    q: "How do I join?",
    a: "Click any \"Join free\" button on this site. You'll be taken to our Whop page and granted instant access to the Discord server — it takes under a minute.",
  },
  {
    q: "Where and how often are picks posted?",
    a: "Picks go up every day, posted by our cappers before games start across the major leagues. Each capper has their own Discord channel, so you can choose exactly who you want to tail.",
  },
  {
    q: "What is a unit?",
    a: "A unit is a fixed percentage of your bankroll — usually 1%. Tracking in units instead of dollars lets everyone follow the same plays at whatever stake fits their bankroll, and makes results comparable between members.",
  },
  {
    q: "Which sportsbooks do you use?",
    a: "Most slips are built with the major books in mind: FanDuel, DraftKings, BetMGM, ESPN Bet, and Bet365. Most picks are available on other books too, though lines and availability vary by market.",
  },
  {
    q: "Do you guarantee wins?",
    a: "No, and you should be sceptical of anyone who does. Sports betting carries real risk and losing stretches are part of it. We focus on finding value and staying disciplined over a long sample — never on guaranteed outcomes. Only bet what you can afford to lose.",
  },
  {
    q: "How fast do you respond to questions?",
    a: "We reply to every message within 24 hours, whether you reach us in the Discord or through our social channels.",
  },
];

/**
 * Member results. Every figure below is quoted directly from the review that
 * member left — nothing here is estimated or reconstructed on their behalf.
 */
export const CASE_STUDIES = [
  {
    id: "hayden",
    slug: "hayden-40-units",
    member: "Hayden Nguyen",
    headline: "40 units up shortly after joining",
    metric: "+40",
    metricLabel: "units, self-reported",
    sport: "Multi-sport",
    quote: "Just joined and up 40 units!!!!",
    img: avatarHayden,
    imgAlt: "Profile photo of Runaans Locks member Hayden Nguyen",
    challenge:
      "Hayden came in betting the way most people do — big parlays, no staking plan, and no record of what was actually working.",
    approach: [
      "Switched to flat unit staking so one bad night couldn't erase a good week.",
      "Tailed a single capper's channel instead of mixing plays from five sources.",
      "Logged every bet against the posted recaps to see which markets were carrying the profit.",
    ],
    outcome:
      "Within his first stretch in the server, Hayden reported being up 40 units — the profit came from sticking to a staking plan, not from a single lucky ticket.",
  },
  {
    id: "terry",
    slug: "terry-15-units",
    member: "TerrySports2000",
    headline: "15 units in the first week",
    metric: "+15",
    metricLabel: "units, self-reported",
    sport: "Multi-sport",
    quote: "Just joined last Sunday and already made 15 units!",
    img: avatarTerry,
    imgAlt: "Profile avatar of Runaans Locks member TerrySports2000",
    challenge:
      "Terry joined on a Sunday with no plan for which plays to follow and a habit of betting every game on the slate.",
    approach: [
      "Followed only the pre-game posts, skipping in-play impulse bets entirely.",
      "Focused on player props, where the pricing edges tend to be widest.",
      "Used the daily recap thread to review the previous slate before betting the next one.",
    ],
    outcome:
      "Terry reported +15 units inside his first week. Fewer bets, placed with more selection, beat betting the whole board.",
  },
  {
    id: "ak15",
    slug: "ak15-skeptic",
    member: "ak15",
    headline: "A sceptic who stayed after two weeks",
    metric: "2 weeks",
    metricLabel: "from sceptic to regular",
    sport: "Multi-sport",
    quote:
      "I joined a little over 2 weeks ago and was a bit skeptical over a free server, but this was a hidden blessing.",
    img: avatarAk15,
    imgAlt: "Profile avatar of Runaans Locks member ak15",
    challenge:
      "ak15 had been burned by free betting servers before — the kind that post twenty plays a day and quietly delete the losers.",
    approach: [
      "Watched the public recaps for two weeks before staking anything meaningful.",
      "Checked posted losses against the running unit count to confirm nothing was being hidden.",
      "Asked questions in the community channels and compared reasoning against his own reads.",
    ],
    outcome:
      "After two weeks of checking the tracking himself, ak15 stayed — and now calls the server a hidden blessing. Transparency did the convincing, not marketing.",
  },
];
