import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowUpRight, ArrowRight, Clock } from "lucide-react";
import Seo from "../components/Seo";
import Section from "../components/ui/Section";
import PageHeader from "../components/ui/PageHeader";
import { SITE } from "../lib/site";
import { breadcrumbSchema } from "../lib/schema";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Welcome", href: "/thank-you" },
];

const STEPS = [
  {
    title: "Open the Discord",
    body: "Accept the invite and read #start-here. It explains how channels are organised and which capper posts where.",
  },
  {
    title: "Pick a capper to follow",
    body: "Each capper has their own channel and their own running unit count. Follow one to start rather than tailing everything at once.",
  },
  {
    title: "Set your unit size",
    body: "A unit is roughly 1% of your bankroll. Fixing it up front is the single biggest difference between members who last and members who do not.",
  },
  {
    title: "Check the daily recap",
    body: "Every slate gets a recap with wins and losses posted together. It is the fastest way to learn which markets are carrying the profit.",
  },
];

// Whop's free checkout link redirects here after someone joins, so landing on
// this page is the registration. The session flag stops a reload from
// counting the same join twice.
const REGISTERED_KEY = "rl_registration_tracked";

const useTrackRegistration = () => {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(REGISTERED_KEY)) return;
      sessionStorage.setItem(REGISTERED_KEY, "1");
    } catch {
      // Storage can be blocked (private mode); tracking once more is fine.
    }
    window.whop?.track("complete_registration");
  }, []);
};

const ThankYou = () => {
  useTrackRegistration();

  return (
  <>
    <Seo
      title="Welcome to the Community"
      description="You're in. Here's how to get set up in your first five minutes at Runaans Locks: find your capper, set your unit size, and read the daily recaps."
      path="/thank-you"
      // A confirmation page has no search value and can create duplicate-intent
      // results, so it is deliberately kept out of the index.
      noindex
      schema={breadcrumbSchema(TRAIL)}
    />

    <PageHeader
      trail={TRAIL}
      size="narrow"
      eyebrow={
        <>
          <CheckCircle2 size={14} aria-hidden="true" />
          You&apos;re in
        </>
      }
      title="Welcome to Runaans Locks"
      lead="Thanks for joining. Here's how to get set up in the next five minutes so you're ready before the first slate."
    />

    <Section containerSize="narrow">
      <ol className="flex flex-col gap-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="card flex gap-5 p-6">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/12 text-sm font-bold text-brand-300 ring-1 ring-brand-400/20"
            >
              {i + 1}
            </span>

            <div>
              <h2 className="text-base font-bold text-ink">{step.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex items-center justify-center gap-2.5 rounded-full border border-brand-500/25 bg-brand-500/10 px-5 py-2.5">
        <Clock size={16} aria-hidden="true" className="shrink-0 text-brand-300" />
        <p className="text-sm font-medium text-brand-100">
          Stuck on any of it? {SITE.responsePromise}
        </p>
      </div>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <a
          href={SITE.joinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-lg btn-primary"
        >
          Open the Discord
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
        <Link to="/#faq" className="btn btn-lg btn-secondary">
          Read the FAQ
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <p className="mt-8 text-center text-sm text-ink-subtle">
        Still have questions? The{" "}
        <Link to="/#faq" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
          FAQ
        </Link>{" "}
        covers posting times and which sportsbooks we build slips for.
      </p>
    </Section>
  </>
  );
};

export default ThankYou;
