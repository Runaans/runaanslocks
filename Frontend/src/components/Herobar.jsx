import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, CheckCircle2 } from "lucide-react";
import stadium from "../assets/stadium.avif";
import stadiumPhone from "../assets/stadium-phone.avif";
import { SITE } from "../lib/site";
import Container from "./ui/Container";
import HeroScorecard from "./HeroScorecard";

const TRUST_POINTS = ["Free forever", "No card required", "Picks every day"];

const Herobar = () => (
  <section className="relative isolate flex min-h-[min(100svh,46rem)] items-center overflow-hidden">
    {/* A night game, rendered for this site. Decorative, so it has no alt text */}
    <picture>
      <source media="(max-width: 767px)" srcSet={stadiumPhone} />
      <img
        src={stadium}
        alt=""
        width="2400"
        height="1400"
        fetchPriority="high"
        className="hero-drift absolute inset-0 -z-10 h-full w-full object-cover"
      />
    </picture>
    {/* Shade behind the words only, so the lights stay bright, then a fade into the page */}
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-gradient-to-b from-surface-0/10 via-surface-0/80 via-45% to-surface-0/30 lg:hidden"
    />
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 hidden bg-[radial-gradient(ellipse_60%_52%_at_24%_54%,rgba(9,7,15,0.88),rgba(9,7,15,0.62)_50%,transparent)] lg:block"
    />
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-b from-transparent to-surface-0"
    />

    <Container size="wide" className="grid items-center gap-14 py-24 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
      <div className="max-w-2xl">
        <p className="eyebrow">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rounded-full bg-brand-400"
          />
          {SITE.name}
        </p>

        <h1 className="headline mt-5 text-[2.75rem] text-ink sm:text-6xl lg:text-7xl">
          Your edge in{" "}
          <span className="text-shimmer">
            sports betting
          </span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-ink-muted sm:text-xl">
          Data-driven picks, transparent unit tracking, and a fast-growing
          community built to help you make smarter plays, starting today for
          free.
        </p>

        {/* Primary conversion point, kept above the fold on every breakpoint */}
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={SITE.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-lg btn-primary btn-sheen w-full sm:w-auto"
          >
            Join free on Discord
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>

          <Link to="/#results" className="btn btn-lg btn-secondary w-full sm:w-auto">
            See our record
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2">
          {TRUST_POINTS.map((point) => (
            <li key={point} className="flex items-center gap-2 text-sm text-ink-muted">
              <CheckCircle2 size={16} aria-hidden="true" className="text-brand-400" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      {/* Desktop only: on phones the full board sits right below the hero */}
      <HeroScorecard className="hidden lg:block" />
    </Container>
  </section>
);

export default Herobar;
