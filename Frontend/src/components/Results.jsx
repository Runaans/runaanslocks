import CountUp from "react-countup";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { STATS } from "../lib/content";
import {
  PERIODS,
  UPDATED,
  capperById,
  cappers,
  combined,
  formatDate,
  formatUnits,
  recentWins,
  shareOf,
  unitsTone,
} from "../lib/record";
import { accentOf } from "../lib/accents";
import { fadeUp } from "../utility/animation";
import Container from "./ui/Container";
import CapperBadge from "./ui/CapperBadge";
import LiveDot from "./ui/LiveDot";
import LiveUnits from "./ui/LiveUnits";
import Reveal from "./ui/Reveal";
import SportIcon from "./ui/SportIcon";
import DailyResults from "./DailyResults";
import UnitsChart from "./UnitsChart";

const shortDay = (iso) => formatDate(iso, { month: "short", day: "numeric" });

/** Bars slide out from the left the first time they are seen. */
const growX = {
  initial: { scaleX: 0 },
  whileInView: { scaleX: 1 },
  viewport: { once: true },
  transition: { duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] },
};

const Label = ({ children }) => (
  <h3 className="flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brand-200 uppercase">
    {children}
  </h3>
);

/* Combined ---------------------------------------------------------------- */

/** How the combined all-time units split between the cappers. */
const SplitBar = () => {
  if (cappers.some((c) => shareOf(c) === null)) return null;

  return (
    <div className="mt-auto pt-8">
      <motion.div aria-hidden="true" className="flex h-3 origin-left gap-1" {...growX}>
        {cappers.map((c) => (
          <div
            key={c.id}
            className={`h-full rounded-full ${accentOf(c).bar}`}
            style={{ width: `${shareOf(c)}%` }}
          />
        ))}
      </motion.div>

      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
        {cappers.map((c) => (
          <li key={c.id} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${accentOf(c).dot}`} />
            <span className="font-semibold text-ink">{c.name}</span>
            <span className="text-ink-subtle tabular-nums">
              {formatUnits(c.allTime)}, {shareOf(c).toFixed(0)}% of the total
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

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

    <dl className="mt-8 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
      {PERIODS.map((p) => (
        <div
          key={p.id}
          className="flex items-baseline justify-between gap-4 rounded-xl bg-white/[0.03] px-4 py-3 ring-1 ring-line sm:block sm:py-4"
        >
          <dt className="text-xs font-semibold text-ink-subtle uppercase">{p.label}</dt>
          <dd
            className={`font-display text-lg font-bold whitespace-nowrap tabular-nums sm:mt-1.5 sm:text-xl ${unitsTone(combined.periods[p.id])}`}
          >
            <LiveUnits value={combined.periods[p.id]} />
          </dd>
        </div>
      ))}
    </dl>

    <SplitBar />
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
        <CapperBadge capper={capper} size="lg" />
        <div className="min-w-0 flex-1">
          <h3 className="text-xl font-extrabold text-ink">{capper.name}</h3>
          <p className={`text-xs font-bold tracking-[0.14em] uppercase ${accent.text}`}>
            {capper.role}
          </p>
        </div>
        <p className="shrink-0 self-start text-right text-xs text-ink-subtle">
          Last result
          <span className="block font-semibold text-ink-muted">{shortDay(capper.updated)}</span>
        </p>
      </div>

      <p className="mt-7 text-xs font-semibold text-ink-subtle uppercase">All-time</p>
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

/* By sport and recent wins ------------------------------------------------- */

/** Only a capper whose picks are logged one by one can be split by sport. */
const SportCard = ({ capper }) => {
  const biggest = Math.max(...capper.sportUnits.map((s) => Math.abs(s.units)), 1);

  return (
    <article className="card flex h-full min-w-0 flex-col p-5 sm:p-7">
      <Label>
        {capper.name} by sport, {capper.updated.slice(0, 4)}
      </Label>

      <ul className="mt-6 flex flex-1 flex-col justify-around gap-6">
        {capper.sportUnits.map((s) => (
          <li key={s.id}>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-200 ring-1 ring-brand-400/25">
                <SportIcon sport={s.id} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink capitalize">{s.id}</span>
                <span className="block text-xs text-ink-subtle">{s.plays} picks graded</span>
              </span>
              <span className={`font-display text-xl font-extrabold tabular-nums ${unitsTone(s.units)}`}>
                <LiveUnits value={s.units} />
              </span>
            </div>
            <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className={`h-full origin-left rounded-full ${s.units >= 0 ? "bg-win" : "bg-loss"}`}
                style={{ width: `${(Math.abs(s.units) / biggest) * 100}%` }}
                {...growX}
              />
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
};

const RecentWins = ({ wins }) => (
  <div className="card h-full min-w-0 p-5 sm:p-7">
    <Label>
      <LiveDot />
      Recent wins
    </Label>

    <ul className="mt-3 divide-y divide-line">
      {wins.map((w, i) => {
        const capper = capperById[w.capper];

        return (
          <motion.li
            key={`${w.date}-${w.pick}`}
            variants={fadeUp(i * 0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex items-center gap-3 py-3"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-brand-200 ring-1 ring-brand-400/25">
              <SportIcon sport={w.sport} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-snug font-semibold text-ink sm:text-base">
                {w.pick}
                {w.odds && <span className="ml-2 font-medium text-ink-subtle">{w.odds}</span>}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-subtle">
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${accentOf(capper).dot}`} />
                {capper.name}
                <span aria-hidden="true">·</span>
                {shortDay(w.date)}
              </span>
            </span>
            <span className="shrink-0 text-right font-display font-bold text-win tabular-nums">
              {formatUnits(w.units)}
            </span>
          </motion.li>
        );
      })}
    </ul>
  </div>
);

/* Community stats --------------------------------------------------------- */

const CommunityStats = () => (
  <dl
    // An odd last stat spans both mobile columns so it sits centred, not orphaned
    className="grid grid-cols-2 gap-x-4 gap-y-8 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2 sm:grid-cols-3"
  >
    {STATS.map((stat) => (
      // flex-col-reverse puts the number above the label visually while
      // keeping the term-before-value order the markup requires.
      <div key={stat.id} className="flex flex-col-reverse items-center text-center">
        <dt className="mt-1.5 text-sm font-semibold text-ink-muted">{stat.label}</dt>
        <dd className="font-display text-3xl font-extrabold tracking-tight text-ink tabular-nums sm:text-4xl">
          {stat.prefix}
          <CountUp
            end={stat.value}
            suffix={stat.suffix}
            separator={stat.separator}
            duration={2.4}
            delay={0.2}
            enableScrollSpy
            scrollSpyOnce
          />
        </dd>
      </div>
    ))}
  </dl>
);

/* Section ------------------------------------------------------------------ */

const Results = () => {
  const wins = recentWins.slice(0, 5);
  const bySport = cappers.find((c) => c.sportUnits.length > 0);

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
      <div aria-hidden="true" className="grid-overlay grid-drift absolute inset-0 -z-10 opacity-25" />

      <Container className="py-20 sm:py-24">
        <Reveal className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">Track record</p>
            <h2
              id="results-title"
              className="mt-4 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              Two cappers. Every unit counted.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
              Winning days and losing days both go on the board. These numbers
              come straight from our pick log and daily recaps.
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

          {bySport && (
            <Reveal className="min-w-0 lg:col-span-5">
              <SportCard capper={bySport} />
            </Reveal>
          )}
          {wins.length > 0 && (
            <Reveal className={`min-w-0 ${bySport ? "lg:col-span-7" : "lg:col-span-12"}`} delay={0.1}>
              <RecentWins wins={wins} />
            </Reveal>
          )}
        </div>

        <p className="mt-4 text-xs text-ink-subtle">
          Units are net of losses. Past results do not guarantee future wins.
          Please bet responsibly.
        </p>

        <div className="mt-14 border-t border-line pt-12">
          <CommunityStats />
        </div>
      </Container>
    </section>
  );
};

export default Results;
