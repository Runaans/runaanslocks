import { Link } from "react-router-dom";
import { ArrowUpRight, Home } from "lucide-react";
import Seo from "../components/Seo";
import Container from "../components/ui/Container";
import { SITE } from "../lib/site";

const SUGGESTIONS = [
  { label: "Home", to: "/", desc: "Picks, pricing, and what the community does" },
  { label: "Full record", to: "/record", desc: "Every result, wins and losses" },
  { label: "Reviews", to: "/#reviews", desc: "What members say about the server" },
  { label: "Pricing", to: "/#pricing", desc: "Free forever, plus what's coming" },
  { label: "FAQ", to: "/#faq", desc: "Joining, posting times, sportsbooks" },
  { label: "Getting started", to: "/thank-you", desc: "Your first five minutes" },
  { label: "Contact", to: "/#contact", desc: SITE.responsePromiseShort },
];

const NotFound = () => (
  <>
    <Seo
      title="Page Not Found"
      description="That page doesn't exist. Head back to the Runaans Locks homepage for free daily picks, member reviews, and the community Discord."
      path="/404"
      noindex
    />

    <section className="relative isolate overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,255,0.18),transparent_58%)]"
      />

      <Container size="narrow">
        <p className="eyebrow">Error 404</p>

        <h1 className="headline mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl">
          This one
          <span className="headline-outline block">didn&apos;t cash</span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
          The page you were looking for doesn&apos;t exist, or it moved. No harm
          done. Here&apos;s where everything else lives.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link to="/" className="btn btn-lg btn-primary">
            <Home size={18} aria-hidden="true" />
            Back to home
          </Link>
          <a
            href={SITE.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-lg btn-secondary"
          >
            Join free on Discord
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>

        <nav aria-label="Suggested pages" className="mt-14">
          <h2 className="label">
            Popular pages
          </h2>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {SUGGESTIONS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="card card-interactive block p-4">
                  <span className="card-title block">{item.label}</span>
                  <span className="mt-0.5 block text-sm text-ink-muted">{item.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  </>
);

export default NotFound;
