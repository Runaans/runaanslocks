import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, Quote, TrendingUp } from "lucide-react";
import Seo from "../components/Seo";
import Section from "../components/ui/Section";
import PageHeader from "../components/ui/PageHeader";
import { CASE_STUDIES } from "../lib/content";
import { SITE } from "../lib/site";
import { breadcrumbSchema, itemListSchema, graph } from "../lib/schema";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Member results", href: "/case-studies" },
];

const CaseStudies = () => (
  <>
    <Seo
      title="Member Results & Case Studies"
      description="Three Runaans Locks members, three approaches, three sets of results — including what changed in how they staked, tracked, and selected bets. Figures self-reported by members."
      path="/case-studies"
      schema={graph(
        breadcrumbSchema(TRAIL),
        itemListSchema(
          "Runaans Locks member case studies",
          CASE_STUDIES.map((study) => ({
            name: `${study.member}: ${study.headline}`,
            href: `/case-studies#${study.slug}`,
          })),
        ),
      )}
    />

    <PageHeader
      trail={TRAIL}
      eyebrow="Case studies"
      title="What changed for members after they joined"
      lead="Three members, three starting points. Each story covers what they were doing before, what they changed, and the result they reported back to the server."
    />

    <Section>
      <div className="flex flex-col gap-6">
        {CASE_STUDIES.map((study, index) => (
          <article
            key={study.id}
            id={study.slug}
            className="card overflow-hidden lg:grid lg:grid-cols-[19rem_1fr]"
          >
            {/* Summary rail */}
            <div className="flex flex-col gap-5 border-b border-line bg-surface-2/60 p-7 lg:border-r lg:border-b-0">
              <div className="flex items-center gap-3">
                <img
                  src={study.img}
                  alt={study.imgAlt}
                  width="48"
                  height="48"
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className="h-12 w-12 rounded-full object-cover ring-1 ring-line-strong"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{study.member}</p>
                  <p className="truncate text-xs text-ink-subtle">{study.sport}</p>
                </div>
              </div>

              <div className="rounded-xl border border-brand-500/25 bg-brand-500/10 p-5">
                <p className="flex items-center gap-2 text-3xl font-bold tracking-tight text-ink">
                  <TrendingUp size={22} aria-hidden="true" className="text-brand-300" />
                  {study.metric}
                </p>
                <p className="mt-1 text-xs text-ink-muted">{study.metricLabel}</p>
              </div>

              <figure>
                <Quote size={18} aria-hidden="true" className="text-brand-400/50" />
                <blockquote className="mt-2 text-sm leading-relaxed text-pretty text-ink-muted">
                  {study.quote}
                </blockquote>
                <figcaption className="mt-2 text-xs text-ink-subtle">
                  — {study.member}, in the Discord
                </figcaption>
              </figure>
            </div>

            {/* Narrative */}
            <div className="p-7 sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight text-balance text-ink sm:text-2xl">
                {study.headline}
              </h2>

              <div className="mt-6 flex flex-col gap-6">
                <div>
                  <h3 className="text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">
                    The starting point
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink-muted">{study.challenge}</p>
                </div>

                <div>
                  <h3 className="text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">
                    What changed
                  </h3>
                  <ul className="mt-3 flex flex-col gap-2.5">
                    {study.approach.map((step) => (
                      <li key={step} className="flex gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400"
                        />
                        <span className="leading-relaxed text-ink-muted">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">
                    The result
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink-muted">{study.outcome}</p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Honesty note — these figures come from members, not from an audit */}
      <p className="mt-8 rounded-xl border border-line bg-surface-1 p-5 text-sm leading-relaxed text-ink-subtle">
        <strong className="font-semibold text-ink-muted">About these numbers:</strong>{" "}
        every figure above is self-reported by the member who posted it in our
        Discord, and reflects their own staking, timing, and sportsbook. Your
        results will differ. Sports betting carries real financial risk and past
        performance never guarantees future returns — read our{" "}
        <Link to="/terms" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
          terms of use
        </Link>{" "}
        before you follow any pick.
      </p>

      {/* Onward links */}
      <div className="mt-14 rounded-2xl border border-brand-500/25 bg-brand-500/[0.07] p-8 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-balance text-ink sm:text-3xl">
          Write the next one
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-pretty text-ink-muted">
          The picks, the tracking, and the community are free. {SITE.responsePromise}
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={SITE.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-lg btn-primary"
          >
            Join free on Discord
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <Link to="/#pricing" className="btn btn-lg btn-secondary">
            Compare plans
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-6 text-sm text-ink-subtle">
          Still deciding? Read the{" "}
          <Link to="/#faq" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
            FAQ
          </Link>{" "}
          or see{" "}
          <Link to="/#reviews" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
            what members say
          </Link>
          .
        </p>
      </div>
    </Section>
  </>
);

export default CaseStudies;
