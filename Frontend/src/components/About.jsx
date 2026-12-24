import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Container from "./ui/Container";
import SectionHeading from "./ui/SectionHeading";

const VALUES = [
  {
    title: "Data-driven picks",
    body: "Matchups, trends, and stats behind every play.",
  },
  {
    title: "Transparent tracking",
    body: "Losses get posted next to the wins, so the whole record is public.",
  },
  {
    title: "Community first",
    body: "Members talk through plays, share slips, and learn from each other.",
  },
];

const About = () => (
  <section id="about" className="relative isolate overflow-hidden py-20 sm:py-24 lg:py-28">
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,255,0.16),transparent_55%)]"
    />
    <div aria-hidden="true" className="grid-overlay absolute inset-0 -z-10 opacity-20" />
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-gradient-to-b from-surface-0/40 via-transparent to-surface-0"
    />

    <Container>
      <SectionHeading
        eyebrow="About us"
        title="Built for"
        outline="smarter betting"
        lead="Runaans Locks started as a shared passion for sports betting and grew into a community built on sharp picks and honest tracking."
      />

      <div className="mt-14 grid gap-5 md:grid-cols-3">
        {VALUES.map((value) => (
          <div key={value.title} className="card card-interactive p-6">
            <h3 className="text-base font-bold text-ink">{value.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{value.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link
          to="/#contact"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition-colors hover:text-brand-200"
        >
          Get in touch with us
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </Container>
  </section>
);

export default About;
