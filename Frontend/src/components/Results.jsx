import CountUp from "react-countup";
import { CalendarCheck, TrendingUp } from "lucide-react";
import { RECORD, STATS } from "../lib/content";
import {
  SHOW_PLACEHOLDERS,
  isNum,
  show,
  isCompleteWin,
  cappers,
  capperById,
  combined,
  shareOf,
  formatUnits,
  formatDate,
} from "../lib/record";
import Container from "./ui/Container";
import UnitsChart from "./UnitsChart";
import CapperBadge from "./ui/CapperBadge";
import { accentOf } from "../lib/accents";

/** Green for profit, red for a losing line, neutral while a number is missing. */
const unitsTone = (u) => (!isNum(u) ? "text-ink-subtle" : u >= 0 ? "text-win" : "text-loss");

const Tag = ({ children }) => (
  <span className="inline-flex h-6 min-w-[3.25rem] shrink-0 items-center justify-center rounded-md bg-brand-500/15 px-2 text-[0.6875rem] font-bold tracking-wider text-brand-200 uppercase ring-1 ring-brand-400/25">
    {children}
  </span>
);

const Label = ({ children, className = "" }) => (
  <h3
    className={`flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-brand-200 uppercase ${className}`}
  >
    {children}
  </h3>
);

/* Combined ---------------------------------------------------------------- */

/** How the combined all-time units split between the cappers. */
const SplitBar = () => {
  const slices = cappers.map((c) => ({ capper: c, share: shareOf(c) }));
  if (slices.some((s) => s.share == null)) return null;

  return (
    <div className="mt-8 border-t border-line pt-6">
      <div aria-hidden="true" className="flex h-3 gap-1 overflow-hidden rounded-full">
        {slices.map(({ capper, share }) => (
          <div
            key={capper.id}
            className={`h-full rounded-full ${accentOf(capper).bar}`}
            style={{ width: `${share}%` }}
          />
        ))}
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
        {slices.map(({ capper, share }) => (
          <li key={capper.id} className="flex items-center gap-2.5 text-sm">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${accentOf(capper).dot}`} />
            <span className="font-semibold text-ink">{capper.name}</span>
            <span className="text-ink-subtle tabular-nums">
              {formatUnits(capper.allTime)}, {share.toFixed(0)}% of the total
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const CombinedCard = ({ periods }) => (
  <article className="card relative overflow-hidden border-brand-500/30 p-6 shadow-glow sm:p-8 lg:col-span-12">
    <div
      aria-hidden="true"
      className="absolute -top-32 -left-24 -z-10 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl"
    />
    <div
      aria-hidden="true"
      className="absolute -right-24 -bottom-32 -z-10 h-72 w-72 rounded-full bg-win/10 blur-3xl"
    />

    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
      <div>
        <Label>
          <TrendingUp size={15} aria-hidden="true" />
          Combined all-time
        </Label>
        <p
          className={`mt-5 font-display text-6xl leading-none font-extrabold tracking-tight tabular-nums sm:text-7xl lg:text-8xl ${unitsTone(combined.allTime)}`}
        >
          {formatUnits(combined.allTime)}
        </p>
        <p className="mt-3 text-sm font-medium text-ink-muted">
          {cappers.map((c) => c.name).join(" and ")} together, net of losses
        </p>
      </div>

      {periods.length > 0 && (
        <dl className="grid gap-2.5 sm:grid-cols-3 sm:gap-3">
          {periods.map((p) => (
            <div
              key={p.id}
              className="flex items-baseline justify-between gap-4 rounded-xl bg-white/[0.03] px-4 py-3 ring-1 ring-line sm:block sm:py-4"
            >
              <dt className="text-xs font-semibold text-ink-subtle uppercase">{p.label}</dt>
              <dd
                className={`font-display text-lg font-bold whitespace-nowrap tabular-nums sm:mt-1.5 sm:text-2xl ${unitsTone(combined.periods[p.id])}`}
              >
                {formatUnits(combined.periods[p.id])}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>

    <SplitBar />
  </article>
);

/* Per capper --------------------------------------------------------------- */

const CapperCard = ({ capper, periods }) => {
  const accent = accentOf(capper);

  return (
    <li
      className={`card card-interactive relative isolate flex flex-col overflow-hidden p-6 sm:p-7 ${accent.border}`}
    >
      <div
        aria-hidden="true"
        className={`absolute -top-24 -right-20 -z-10 h-56 w-56 rounded-full blur-3xl ${accent.glow}`}
      />

      <div className="flex items-center gap-4">
        <CapperBadge capper={capper} size="lg" />
        <div className="min-w-0">
          <h3 className="text-xl font-extrabold text-ink">{capper.name}</h3>
          <p className={`text-xs font-bold tracking-[0.14em] uppercase ${accent.text}`}>
            {capper.role}
          </p>
        </div>
      </div>

      <p className="mt-7 text-xs font-semibold text-ink-subtle uppercase">All-time</p>
      <p
        className={`mt-1.5 font-display text-5xl leading-none font-extrabold tracking-tight tabular-nums ${unitsTone(capper.allTime)}`}
      >
        {formatUnits(capper.allTime)}
      </p>

      {periods.length > 0 && (
        <dl className="mt-6 divide-y divide-line border-t border-line">
          {periods.map((p) => (
            <div key={p.id} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm font-medium text-ink-muted">{p.label}</dt>
              <dd
                className={`font-display text-base font-bold whitespace-nowrap tabular-nums sm:text-lg ${unitsTone(capper.periods?.[p.id])}`}
              >
                {formatUnits(capper.periods?.[p.id])}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {capper.sports?.length > 0 && (
        <ul aria-label={`Sports ${capper.name} covers`} className="mt-auto flex flex-wrap gap-2 pt-5">
          {capper.sports.map((sport) => (
            <li
              key={sport}
              className="rounded-full border border-line-strong px-3 py-1 text-xs font-semibold text-ink-muted"
            >
              {sport}
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

/* Seasons and recent wins ------------------------------------------------- */

const SeasonCard = ({ season }) => (
  <article className="card card-interactive flex h-full min-w-0 flex-col p-6">
    <div className="flex items-center justify-between gap-3">
      <Tag>{season.league}</Tag>
      <span className="truncate text-xs font-medium text-ink-subtle">{season.season}</span>
    </div>

    <p
      className={`mt-6 font-display text-6xl leading-none font-extrabold tracking-tight tabular-nums ${unitsTone(season.units)}`}
    >
      {formatUnits(season.units, { approx: season.approx })}
    </p>
    <p className="mt-3 text-sm font-medium text-ink-muted">
      {season.league} units this season, both cappers
    </p>
  </article>
);

const RecentWins = ({ wins }) => (
  <div className="card h-full min-w-0 p-5 sm:p-6">
    <Label>
      <span aria-hidden="true" className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-win opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-win" />
      </span>
      Recent wins
    </Label>

    {wins.length > 0 ? (
      <ul className="mt-3 divide-y divide-line">
        {wins.map((w) => {
          const capper = capperById[w.capper];

          return (
            <li key={`${w.date}-${w.pick}`} className="flex items-center gap-3 py-3">
              <Tag>{w.tag}</Tag>
              <span className="min-w-0 flex-1">
                <span className="block text-sm leading-snug font-semibold text-ink sm:text-base">
                  {w.pick}
                  {w.odds && <span className="ml-2 font-medium text-ink-subtle">{w.odds}</span>}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-subtle">
                  {capper && (
                    <>
                      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${accentOf(capper).dot}`} />
                      {capper.name}
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  {formatDate(w.date, { month: "short", day: "numeric" })}
                </span>
              </span>
              <span className="shrink-0 text-right font-display font-bold text-win tabular-nums">
                {formatUnits(w.units)}
              </span>
            </li>
          );
        })}
      </ul>
    ) : (
      // Only reachable in development: production hides this card when empty.
      <p className="mt-4 rounded-lg border border-dashed border-line-strong px-4 py-3 text-sm text-ink-subtle">
        No recent wins yet. Add them to RECORD.recentWins in src/lib/content.js.
      </p>
    )}
  </div>
);

/* Community stats --------------------------------------------------------- */

const CommunityStats = ({ stats }) => (
  <dl
    // An odd last stat spans both mobile columns so it sits centred, not orphaned
    className={`grid grid-cols-2 gap-x-4 gap-y-8 max-sm:[&>*:last-child:nth-child(odd)]:col-span-2 ${stats.length === 4 ? "lg:grid-cols-4" : "sm:grid-cols-3"}`}
  >
    {stats.map((stat) => (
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
  const showCombined = show(isNum(combined.allTime));
  const seasons = RECORD.seasons.filter((s) => show(isNum(s.units)));
  const recentWins = RECORD.recentWins.filter(isCompleteWin).slice(0, 5);
  const showRecentWins = recentWins.length > 0 || SHOW_PLACEHOLDERS;
  const hasRecord = showCombined || cappers.length > 0 || seasons.length > 0 || recentWins.length > 0;
  const updated = formatDate(RECORD.updated);
  const periods = RECORD.periods.filter((p) => p.label);
  const bottomCount = seasons.length + (showRecentWins ? 1 : 0);

  // Once a real all-time unit count is shown, the rounded "100+ units" stat
  // would just repeat it with a less precise number.
  const stats = isNum(combined.allTime) ? STATS.filter((s) => s.id !== "units") : STATS;

  return (
    <section
      id="results"
      aria-labelledby={hasRecord ? "results-title" : undefined}
      aria-label={hasRecord ? undefined : "Community results at a glance"}
      className="relative isolate overflow-hidden border-y border-line bg-surface-1"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,255,0.16),transparent_60%)]"
      />
      <div aria-hidden="true" className="grid-overlay absolute inset-0 -z-10 opacity-25" />

      <Container className={hasRecord ? "py-20 sm:py-24" : "py-12 sm:py-14"}>
        {hasRecord && (
          <>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="eyebrow">Track record</p>
                <h2
                  id="results-title"
                  className="mt-4 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
                >
                  Two cappers. Every unit counted.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
                  Every pick goes up in the Discord and every result gets posted,
                  wins and losses alike. These numbers come straight from the daily
                  recaps.
                </p>
              </div>

              {updated && (
                <p className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-line-strong bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-ink-muted sm:self-auto">
                  <CalendarCheck size={14} aria-hidden="true" className="text-brand-300" />
                  Updated {updated}
                </p>
              )}
            </div>

            <div className="mt-10 grid gap-4 lg:grid-cols-12">
              {showCombined && <CombinedCard periods={periods} />}

              <div className="min-w-0 lg:col-span-12">
                <UnitsChart />
              </div>

              {cappers.length > 0 && (
                <ul
                  aria-label="Units by capper"
                  className={`grid gap-4 lg:col-span-12 ${cappers.length > 1 ? "md:grid-cols-2" : ""}`}
                >
                  {cappers.map((capper) => (
                    <CapperCard key={capper.id} capper={capper} periods={periods} />
                  ))}
                </ul>
              )}

              {seasons.map((season) => (
                <div key={season.id} className={bottomCount > 1 ? "lg:col-span-4" : "lg:col-span-12"}>
                  <SeasonCard season={season} />
                </div>
              ))}

              {showRecentWins && (
                <div className={seasons.length ? "lg:col-span-8" : "lg:col-span-12"}>
                  <RecentWins wins={recentWins} />
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-ink-subtle">
              Units are net of losses. Past results do not guarantee future wins.
              Please bet responsibly.
            </p>
          </>
        )}

        <div className={hasRecord ? "mt-14 border-t border-line pt-12" : ""}>
          <CommunityStats stats={stats} />
        </div>
      </Container>
    </section>
  );
};

export default Results;
