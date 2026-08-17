import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

const VALUES = [
  {
    title: "Data-driven picks",
    body: "Our approach is built around analysis, trends, and finding value instead of chasing random plays.",
  },
  {
    title: "Transparent tracking",
    body: "Losses get posted next to the wins. Credibility only exists if the whole record is public.",
  },
  {
    title: "Community first",
    body: "More than just picks — a place where members connect, learn, and get better together.",
  },
];

const About = () => (
  <section id="about" className="relative isolate overflow-hidden py-20 sm:py-24 lg:py-28">
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.16),transparent_55%)]"
    />
    <div aria-hidden="true" className="grid-overlay absolute inset-0 -z-10 opacity-20" />
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-gradient-to-b from-surface-0/40 via-transparent to-surface-0"
    />

    <Container>
      <SectionHeading
        eyebrow="About us"
        title="Built for smarter betting, backed by community and transparency"
        lead="Runaans Locks started as a shared passion for sports betting and grew into a community focused on sharp picks, honest tracking, and helping members make smarter plays."
      />

      <p className="mx-auto mt-5 max-w-2xl text-center text-base leading-relaxed text-pretty text-ink-subtle sm:text-lg">
        We believe winning long term comes from discipline, consistency, and
        trust — not hype. So we focus on value, transparency, and building a
        space where bettors can learn and grow together.
      </p>

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {VALUES.map((value) => (
          <div key={value.title} className="card card-interactive p-6">
            <h3 className="text-base font-semibold text-ink">{value.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{value.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          to="/case-studies"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition-colors hover:text-brand-200"
        >
          Read what that looks like in practice
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </Container>
  </section>
);

export default About;
