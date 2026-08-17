import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BarChart3, Users, Eye, TrendingUp, ArrowRight } from "lucide-react";
import { FEATURES } from "../lib/content";
import { fadeUp } from "../utility/animation";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";

const ICONS = {
  chart: BarChart3,
  users: Users,
  eye: Eye,
  trending: TrendingUp,
};

/**
 * Icon tints stay inside a controlled range of the brand hue rather than the
 * four unrelated primaries the cards used before.
 */
const TONES = {
  violet: "bg-violet-500/12 text-violet-300 ring-violet-400/20",
  indigo: "bg-indigo-500/12 text-indigo-300 ring-indigo-400/20",
  sky: "bg-sky-500/12 text-sky-300 ring-sky-400/20",
  emerald: "bg-emerald-500/12 text-emerald-300 ring-emerald-400/20",
};

const Explore = () => (
  <Section id="features">
    <SectionHeading
      eyebrow="Features"
      title="Everything you need to bet with an edge"
      lead="Smart plays, honest tracking, and a room full of bettors doing the work with you."
    />

    <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {FEATURES.map((item, i) => {
        const Icon = ICONS[item.icon];

        return (
          <motion.article
            key={item.id}
            variants={fadeUp(i * 0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="card card-interactive flex flex-col p-6"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${TONES[item.tone]}`}
            >
              <Icon size={20} aria-hidden="true" />
            </div>

            <h3 className="mt-5 text-base font-semibold text-ink">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
          </motion.article>
        );
      })}
    </div>

    <div className="mt-10 text-center">
      <Link
        to="/case-studies"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-300 transition-colors hover:text-brand-200"
      >
        See how members put this to work
        <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </div>
  </Section>
);

export default Explore;
