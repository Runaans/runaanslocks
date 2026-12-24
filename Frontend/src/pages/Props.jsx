import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Seo from "../components/Seo";
import RecentWins from "../components/RecentWins";
import CapperAvatar from "../components/ui/CapperAvatar";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SectionHeading from "../components/ui/SectionHeading";
import { UPDATED, cappers, combined, formatDate, formatUnits, recentWins, unitsTone } from "../lib/record";
import { breadcrumbSchema } from "../lib/schema";
import { SITE } from "../lib/site";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Free NFL and NBA props", href: "/free-player-props-discord" },
];

const LEAGUES = [
  { sport: "football", title: "NFL props" },
  { sport: "basketball", title: "NBA props" },
]
  .map((l) => ({ ...l, wins: recentWins.filter((w) => w.sport === l.sport).slice(0, 4) }))
  .filter((l) => l.wins.length);

const STEPS = [
  { title: "Press Join free", body: "It opens our Whop page. No card needed." },
  { title: "Accept the Discord invite", body: "Then read #start-here, which shows where everything is." },
  { title: "Open a capper's channel", body: "Runaans and Gamba each post in their own." },
];

const QUESTIONS = [
  {
    q: "Are the props really free?",
    a: "Yes. The daily picks and the Discord cost nothing. Paid channels may come later, and the free server stays.",
  },
  {
    q: "When do they go up?",
    a: "Every day, before games start.",
  },
  {
    q: "Where can I bet them?",
    a: "Most slips are built for FanDuel, DraftKings, BetMGM, ESPN Bet and Bet365. Lines move, so yours may not match exactly.",
  },
  {
    q: "Do they always win?",
    a: "No. Some days lose, and those days are on the record page with the rest. Only bet what you can afford to lose.",
  },
  {
    q: "How old do I have to be?",
    a: "Old enough to bet where you live. That is 19 in most of Canada and 21 in much of the United States.",
  },
];

const JoinButton = () => (
  <a href={SITE.joinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-primary">
    Join free on Discord
    <ArrowUpRight size={18} aria-hidden="true" />
  </a>
);

const Props = () => (
  <>
    <Seo
      title="Free NFL and NBA Player Props Discord"
      description="Free NFL and NBA player props posted in our Discord every day before games start. Two cappers, a public record with the losses included, and no card required."
      path="/free-player-props-discord"
      schema={breadcrumbSchema(TRAIL)}
    />

    <PageHeader
      trail={TRAIL}
      eyebrow="Free Discord"
      title="Free NFL and NBA"
      outline="player props"
      lead="Runaans and Gamba post their player props in our Discord every day, before games start. Joining is free and you don't need a card."
    >
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <JoinButton />
        <Link to="/record" className="btn btn-lg btn-secondary">
          See the full record
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </PageHeader>

    <Section>
      <SectionHeading align="left" title="Props that" outline="hit lately" />
      <p className="mt-5 max-w-2xl text-ink-muted">
        These are only the wins. The{" "}
        <Link to="/record" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
          full record
        </Link>{" "}
        has the losing days too.
      </p>
      {LEAGUES.map((league) => (
        <div key={league.sport} className="mt-10">
          <h3 className="card-title">{league.title}</h3>
          <RecentWins wins={league.wins} />
        </div>
      ))}
    </Section>

    <Section className="border-y border-line bg-surface-1">
      <SectionHeading align="left" title="Who posts" outline="them" />
      <ul className="mt-10 border-t border-line-strong">
        {cappers.map((c) => (
          <li key={c.id} className="flex flex-col gap-4 border-b border-line py-7 sm:flex-row sm:items-center sm:gap-6">
            <CapperAvatar capper={c} size="lg" />
            <div className="flex-1">
              <h3 className="card-title">
                <Link to={`/${c.id}`} className="hover:text-brand-300">
                  {c.name}
                </Link>
              </h3>
              <p className="mt-1.5 max-w-xl text-ink-muted">{c.about}</p>
            </div>
            <p className="sm:text-right">
              <span className="label block">All time</span>
              <span className={`mt-1 block font-display text-2xl font-extrabold tabular-nums ${unitsTone(c.allTime)}`}>
                {formatUnits(c.allTime)}
              </span>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-ink-muted">
        Together: {formatUnits(combined.allTime)} through {formatDate(UPDATED)}.
      </p>
    </Section>

    <Section>
      <div className="grid gap-16 lg:grid-cols-2">
        <div>
          <SectionHeading align="left" title="How to" outline="get in" />
          <ol className="mt-10 flex flex-col gap-7">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-5">
                <span aria-hidden="true" className="w-8 shrink-0 font-display text-3xl leading-none font-extrabold text-brand-300">
                  {i + 1}
                </span>
                <div>
                  <h3 className="card-title">{step.title}</h3>
                  <p className="mt-1.5 text-ink-muted">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex">
            <JoinButton />
          </div>
        </div>

        <div>
          <SectionHeading align="left" title="Quick" outline="answers" />
          <dl className="mt-10 flex flex-col gap-7">
            {QUESTIONS.map(({ q, a }) => (
              <div key={q}>
                <dt className="card-title">{q}</dt>
                <dd className="mt-1.5 text-ink-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  </>
);

export default Props;
