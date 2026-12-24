import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Seo from "../components/Seo";
import RecentWins from "../components/RecentWins";
import RecordTable from "../components/RecordTable";
import UnitsChart from "../components/UnitsChart";
import CapperAvatar from "../components/ui/CapperAvatar";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SectionHeading from "../components/ui/SectionHeading";
import {
  PERIODS,
  capperById,
  cappers,
  formatDate,
  formatUnits,
  highsAndLows,
  recentWins,
  unitsTone,
} from "../lib/record";
import { breadcrumbSchema } from "../lib/schema";
import { SITE } from "../lib/site";

const monthName = (id) => formatDate(`${id}-01`, { month: "long", year: "numeric" });

const Figure = ({ label, units, note, big = false }) => (
  <div>
    <dt className="label">{label}</dt>
    <dd
      className={`mt-1.5 font-display leading-none font-extrabold tracking-tight whitespace-nowrap tabular-nums ${big ? "text-4xl sm:text-5xl" : "text-xl sm:text-2xl"} ${unitsTone(units)}`}
    >
      {formatUnits(units)}
    </dd>
    {note && <dd className="mt-2 text-sm text-ink-muted">{note}</dd>}
  </div>
);

const Capper = ({ id }) => {
  const capper = capperById[id];
  const other = cappers.find((c) => c.id !== id);
  const wins = recentWins.filter((w) => w.capper === id).slice(0, 4);
  const { bestDay, worstDay, bestMonth, worstMonth } = highsAndLows(id);
  const trail = [
    { label: "Home", href: "/" },
    { label: "Full record", href: "/record" },
    { label: capper.name, href: `/${id}` },
  ];

  return (
    <>
      <Seo
        title={`${capper.name}: Picks and Betting Record`}
        description={`${capper.about} ${formatUnits(capper.allTime)} all time through ${formatDate(capper.updated)}, wins and losses both listed.`}
        path={`/${id}`}
        schema={breadcrumbSchema(trail)}
      />

      <PageHeader
        trail={trail}
        eyebrow={
          <>
            <CapperAvatar capper={capper} size="lg" />
            {capper.role}
          </>
        }
        title={capper.name}
        lead={capper.about}
      >
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line-strong pt-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:items-end">
          <div className="col-span-2 lg:col-span-1">
            <Figure label="All time" units={capper.allTime} big />
          </div>
          {PERIODS.map((p) => (
            <Figure key={p.id} label={p.label} units={capper.periods[p.id]} />
          ))}
        </dl>
        <p className="mt-6 text-sm text-ink-muted">Results through {formatDate(capper.updated)}.</p>
      </PageHeader>

      <Section>
        <UnitsChart only={id} />

        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          <Figure label="Best month" units={bestMonth.units[id]} note={monthName(bestMonth.id)} />
          <Figure label="Worst month" units={worstMonth.units[id]} note={monthName(worstMonth.id)} />
          <Figure label="Best day" units={bestDay.units[id]} note={formatDate(bestDay.day)} />
          <Figure label="Worst day" units={worstDay.units[id]} note={formatDate(worstDay.day)} />
        </dl>

        {wins.length > 0 && (
          <div className="mt-20">
            <SectionHeading align="left" title="Latest" outline="wins" />
            <RecentWins wins={wins} />
          </div>
        )}

        <SectionHeading align="left" title="Month" outline="by month" className="mt-20" />
        <p className="mt-5 mb-8 text-ink-muted">Open a month to see its days.</p>
        <RecordTable only={id} />

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <a href={SITE.joinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-primary">
            Get {capper.name}&apos;s picks free
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <Link to={`/${other.id}`} className="btn btn-lg btn-secondary">
            See {other.name}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </Section>
    </>
  );
};

export default Capper;
