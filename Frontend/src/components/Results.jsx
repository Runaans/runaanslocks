import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp } from "lucide-react";
import { STATS } from "../lib/content";
import {
  PERIODS,
  UPDATED,
  cappers,
  combined,
  formatDate,
  formatUnits,
  recentWins,
  unitsTone,
} from "../lib/record";
import { accentOf } from "../lib/accents";
import Container from "./ui/Container";
import CapperAvatar from "./ui/CapperAvatar";
import LiveDot from "./ui/LiveDot";
import LiveUnits from "./ui/LiveUnits";
import Reveal from "./ui/Reveal";
import SportIcon from "./ui/SportIcon";
import DailyResults from "./DailyResults";
import RecentWins from "./RecentWins";
import UnitsChart from "./UnitsChart";

const shortDay = (iso) => formatDate(iso, { month: "short", day: "numeric" });

const Label = ({ children }) => (
  <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brand-200 uppercase">
    {children}
  </h3>
);

/* Combined ---------------------------------------------------------------- */

const CombinedCard = () => (
  <article className="card relative isolate flex h-full flex-col overflow-hidden border-brand-500/30 p-6 shadow-glow sm:p-8">
    <div
      aria-hidden="true"
      className="aurora absolute -top-32 -left-24 -z-10 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl"
    />
    <div
      aria-hidden="true"
      className="aurora aurora-late absolute -right-24 -bottom-32 -z-10 h-72 w-72 rounded-full bg-win/10 blur-3xl"
    />

    <Label>
      <TrendingUp size={15} aria-hidden="true" />
      Combined all-time
    </Label>
    <p
      className={`mt-5 font-display text-[2.75rem] leading-none font-extrabold tracking-tight tabular-nums sm:text-7xl xl:text-8xl ${unitsTone(combined.allTime)}`}
    >
      <LiveUnits value={combined.allTime} duration={2} />
    </p>
    <p className="mt-3 text-sm font-medium text-ink-muted">
      {cappers.map((c) => c.name).join(" and ")} together, net of losses
    </p>

    <dl className="mt-auto grid gap-2.5 pt-8 sm:grid-cols-3 sm:gap-3">
      {PERIODS.map((p) => (
        <div
          key={p.id}
          className="flex items-baseline justify-between gap-4 rounded-xl bg-white/[0.03] px-4 py-3 ring-1 ring-line sm:block sm:py-4"
        >
          <dt className="label">{p.label}</dt>
          <dd
            className={`font-display text-lg font-bold whitespace-nowrap tabular-nums sm:mt-1.5 sm:text-xl ${unitsTone(combined.periods[p.id])}`}
          >
            <LiveUnits value={combined.periods[p.id]} />
          </dd>
        </div>
      ))}
    </dl>
  </article>
);

/* Per capper --------------------------------------------------------------- */

const CapperCard = ({ capper }) => {
  const accent = accentOf(capper);

  return (
    <article
      className={`card card-interactive relative isolate flex h-full flex-col overflow-hidden p-6 sm:p-7 ${accent.border}`}
    >
      <div
        aria-hidden="true"
        className={`aurora absolute -top-24 -right-20 -z-10 h-56 w-56 rounded-full blur-3xl ${accent.glow}`}
      />

      <div className="flex items-center gap-4">
        <CapperAvatar capper={capper} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-extrabold text-ink">
            {/* Stretched, so the whole card opens the capper's page */}
            <Link to={`/${capper.id}`} className="after:absolute after:inset-0 hover:text-brand-300">
              {capper.name}
            </Link>
          </h3>
          <p className={`text-xs font-bold tracking-[0.14em] uppercase ${accent.text}`}>
            {capper.role}
          </p>
        </div>
        <p className="shrink-0 self-start text-right text-xs text-ink-subtle">
          Last result
          <span className="block font-semibold text-ink-muted">{shortDay(capper.updated)}</span>
        </p>
      </div>

      <p className="label mt-7">All-time</p>
      <p
        className={`mt-1.5 font-display text-[2.5rem] leading-none font-extrabold tracking-tight tabular-nums sm:text-5xl ${unitsTone(capper.allTime)}`}
      >
        <LiveUnits value={capper.allTime} />
      </p>

      <dl className="mt-6 divide-y divide-line border-t border-line">
        {PERIODS.map((p) => (
          <div key={p.id} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-sm font-medium text-ink-muted">{p.label}</dt>
            <dd
              className={`font-display text-base font-bold whitespace-nowrap tabular-nums sm:text-lg ${unitsTone(capper.periods[p.id])}`}
            >
              {formatUnits(capper.periods[p.id])}
            </dd>
          </div>
        ))}
      </dl>

      <ul aria-label={`Sports ${capper.name} covers`} className="mt-auto flex flex-wrap gap-2 pt-5">
        {capper.sports.map((sport) => (
          <li
            key={sport}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1 text-xs font-semibold text-ink-muted"
          >
            <SportIcon sport={sport.toLowerCase()} size={12} />
            {sport}
          </li>
        ))}
      </ul>
    </article>
  );
};

/* Community stats --------------------------------------------------------- */

// "$10,000+" as one piece, so the signs stay beside the number while it counts
const COUNTERS = STATS.map(({ prefix = "", suffix = "", ...stat }) => ({
  ...stat,
  format: (n) => `${prefix}${Math.round(n).toLocaleString("en-US")}${suffix}`,
}));

const CommunityStats = () => (
  <dl
    // An odd last stat spans both mobile columns so it sits centred, not orphaned
    className="grid grid-cols-2 gap-x-4 gap-y-8 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2 sm:grid-cols-3"
  >
    {COUNTERS.map((stat) => (
      // flex-col-reverse puts the number above the label visually while
      // keeping the term-before-value order the markup requires.
      <div key={stat.id} className="flex flex-col-reverse items-center text-center">
        <dt className="mt-1.5 text-sm font-semibold text-ink-muted">{stat.label}</dt>
        <dd className="font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums sm:text-4xl">
          <LiveUnits value={stat.value} duration={2} format={stat.format} />
        </dd>
      </div>
    ))}
  </dl>
);

/* Section ------------------------------------------------------------------ */

const Results = () => {
  const wins = recentWins.slice(0, 8);

  return (
    <section
      id="results"
      aria-labelledby="results-title"
      className="relative isolate overflow-hidden border-b border-line bg-surface-1"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,255,0.16),transparent_60%)]"
      />

      <Container className="py-20 sm:py-24">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow">Track record</p>
            <h2
              id="results-title"
              className="headline mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl"
            >
              Two cappers.
              <span className="headline-outline block">Every unit counted.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
              Winning days and losing days both go on the board.
            </p>
          </div>

          <p className="inline-flex shrink-0 items-center gap-2.5 self-start rounded-full border border-line-strong bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-ink-muted sm:self-auto">
            <LiveDot />
            Results through {formatDate(UPDATED)}
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          <Reveal className="min-w-0 lg:col-span-7">
            <CombinedCard />
          </Reveal>
          <Reveal className="min-w-0 lg:col-span-5" delay={0.1}>
            <DailyResults />
          </Reveal>

          <Reveal className="min-w-0 lg:col-span-12">
            <UnitsChart />
          </Reveal>

          {cappers.map((capper, i) => (
            <Reveal key={capper.id} className="min-w-0 lg:col-span-6" delay={i * 0.1}>
              <CapperCard capper={capper} />
            </Reveal>
          ))}

          {wins.length > 0 && (
            <Reveal className="mt-8 min-w-0 lg:col-span-12">
              <h3 className="headline text-2xl text-ink sm:text-3xl">
                Fresh off <span className="headline-outline">the slip</span>
              </h3>
              <RecentWins wins={wins} />
            </Reveal>
          )}
        </div>

        <div className="mt-10 flex justify-center">
          <Link to="/record" className="btn btn-lg btn-secondary">
            See every result
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-14 border-t border-line pt-12">
          <CommunityStats />
        </div>
      </Container>
    </section>
  );
};

export default Results;
