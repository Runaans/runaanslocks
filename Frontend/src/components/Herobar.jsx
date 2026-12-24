import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowRight, CheckCircle2 } from "lucide-react";
import background from "../assets/background.png";
import { SITE } from "../lib/site";
import Container from "./ui/Container";
import HeroScorecard from "./HeroScorecard";

const TRUST_POINTS = ["Free forever", "No card required", "Picks every day"];

const Herobar = () => (
  <section className="relative isolate flex min-h-[min(100svh,46rem)] items-center overflow-hidden">
    {/* Background image + scrims. Decorative, so it is hidden from assistive tech
        and described in the alt text of the surrounding content instead. */}
    <img
      src={background}
      alt="Neon purple NFL, NBA, MLB and NHL league logos above a glowing grid"
      width="1536"
      height="1024"
      fetchPriority="high"
      className="absolute inset-0 -z-10 h-full w-full scale-105 object-cover blur-[3px]"
    />
    <div aria-hidden="true" className="absolute inset-0 -z-10 bg-surface-0/72" />
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_45%,rgba(139,92,255,0.28),transparent_58%)]"
    />
    <div aria-hidden="true" className="grid-overlay grid-drift absolute inset-0 -z-10 opacity-60" />
    <div
      aria-hidden="true"
      className="aurora absolute top-[8%] left-[4%] -z-10 h-96 w-96 rounded-full bg-brand-500/30 blur-[90px]"
    />
    <div
      aria-hidden="true"
      className="aurora aurora-late absolute right-[2%] bottom-[4%] -z-10 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-[90px]"
    />
    <div
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-b from-transparent to-surface-0"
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

        <h1 className="mt-5 text-[2.75rem] leading-[1.05] font-extrabold tracking-tight text-balance text-ink sm:text-6xl lg:text-7xl">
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
