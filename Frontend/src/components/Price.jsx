import { Check, ArrowUpRight } from "lucide-react";
import { PRICING_PLANS } from "../lib/content";
import { SITE } from "../lib/site";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";
import Reveal from "./ui/Reveal";

const Price = () => (
  <Section id="pricing">
    <SectionHeading
      eyebrow="Pricing"
      title="Simple pricing for every bettor"
      lead="Start free today and unlock more as Runaans Locks grows. No card, no trial timer, no catch."
    />

    <div className="mt-14 grid gap-5 lg:grid-cols-3 lg:items-start">
      {PRICING_PLANS.map((plan, i) => (
        <Reveal
          key={plan.id}
          delay={i * 0.1}
          className={`relative flex flex-col rounded-2xl border p-7 sm:p-8 ${
            plan.featured
              ? "border-brand-500/40 bg-surface-2 shadow-glow lg:-mt-3 lg:pb-10"
              : "border-line bg-surface-1/70"
          }`}
        >
          {plan.featured && (
            <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-brand-500 to-brand-700 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">
              Most popular
            </span>
          )}

          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold text-ink">{plan.title}</h3>
            {plan.comingSoon && (
              <span className="rounded-full border border-brand-500/25 bg-brand-500/10 px-2.5 py-0.5 text-xs font-medium text-brand-300">
                Coming soon
              </span>
            )}
          </div>

          <p className="mt-2 text-sm text-ink-muted">{plan.summary}</p>

          <p className="mt-6 flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              {plan.price}
            </span>
            <span className="text-sm text-ink-subtle">{plan.period}</span>
          </p>

          <ul className="mt-7 flex flex-1 flex-col gap-3.5">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-3">
                <Check
                  size={18}
                  aria-hidden="true"
                  className={`mt-0.5 shrink-0 ${
                    plan.featured ? "text-brand-400" : "text-ink-subtle"
                  }`}
                />
                <span className="text-sm leading-relaxed text-ink-muted">{feature}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            {plan.comingSoon ? (
              // Not a link: there is nothing to buy yet, so this should not
              // send anyone off to a checkout that does not exist.
              <button
                type="button"
                disabled
                aria-label={`${plan.title} plan, coming soon`}
                className="btn btn-lg btn-disabled w-full"
              >
                {plan.cta}
              </button>
            ) : (
              <a
                href={SITE.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-lg btn-primary w-full"
              >
                {plan.cta}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
          </div>
        </Reveal>
      ))}
    </div>

    <p className="mt-8 text-center text-sm text-ink-subtle">
      Questions before you join? {SITE.responsePromise}{" "}
      <a href="#contact" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
        Get in touch
      </a>
      .
    </p>
  </Section>
);

export default Price;
