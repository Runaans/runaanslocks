import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Seo from "../components/Seo";
import RecordTable from "../components/RecordTable";
import UnitsChart from "../components/UnitsChart";
import CapperAvatar from "../components/ui/CapperAvatar";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SectionHeading from "../components/ui/SectionHeading";
import {
  PERIODS,
  STARTED,
  UPDATED,
  cappers,
  combined,
  formatDate,
  formatUnits,
  unitsTone,
} from "../lib/record";
import { breadcrumbSchema } from "../lib/schema";
import { SITE } from "../lib/site";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Full record", href: "/record" },
];

const ROWS = [
  { id: "allTime", label: "All time", of: (r) => r.allTime },
  ...PERIODS.map((p) => ({ ...p, of: (r) => r.periods[p.id] })),
];

const RECORDS = [...cappers, { id: "both", ...combined }];

const Record = () => (
  <>
    <Seo
      title="Full Betting Record"
      description={`Every result Runaans and Gamba have posted since ${formatDate(STARTED)}, wins and losses. ${formatUnits(combined.allTime)} combined through ${formatDate(UPDATED)}.`}
      path="/record"
      schema={breadcrumbSchema(TRAIL)}
    />

    <PageHeader
      trail={TRAIL}
      eyebrow={`Results through ${formatDate(UPDATED)}`}
      title="The full"
      outline="record"
      lead={`Every result either capper has posted since ${formatDate(STARTED)}. The losing days are in here too.`}
    >
      <table className="mt-10 w-full table-fixed text-right tabular-nums">
        <caption className="sr-only">Units won or lost by each capper</caption>
        <colgroup>
          <col className="w-[28%] sm:w-auto" />
        </colgroup>
        <thead>
          <tr className="border-b border-line-strong">
            <td />
            {cappers.map((c) => (
              <th key={c.id} scope="col" className="pb-4 text-sm font-bold text-ink sm:text-base">
                <Link
                  to={`/${c.id}`}
                  className="inline-flex flex-col items-end gap-2 hover:text-brand-300 sm:flex-row sm:items-center sm:gap-3"
                >
                  <CapperAvatar capper={c} />
                  {c.name}
                </Link>
              </th>
            ))}
            <th scope="col" className="pb-4 align-bottom text-sm font-bold text-ink sm:pb-6 sm:text-base">
              Both
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.id} className="border-b border-line">
              <th scope="row" className="py-4 text-left text-sm font-semibold text-ink sm:text-base">
                {row.label}
              </th>
              {RECORDS.map((r) => (
                <td
                  key={r.id}
                  className={`py-4 font-display text-sm font-bold whitespace-nowrap sm:text-xl ${unitsTone(row.of(r))}`}
                >
                  {formatUnits(row.of(r))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </PageHeader>

    <Section>
      <UnitsChart />

      <SectionHeading align="left" title="Month" outline="by month" className="mt-20" />
      <p className="mt-5 mb-8 text-ink-muted">Open a month to see its days.</p>
      <RecordTable />

      <div className="mt-12">
        <a href={SITE.joinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-primary">
          Join free on Discord
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
    </Section>
  </>
);

export default Record;
