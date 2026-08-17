import CountUp from "react-countup";
import { STATS } from "../lib/content";
import Container from "./ui/Container";

const Statistics = () => (
  <section
    aria-label="Community results at a glance"
    className="relative border-y border-line bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900"
  >
    <div aria-hidden="true" className="grid-overlay absolute inset-0 opacity-30" />

    <Container className="relative py-12 sm:py-14">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {STATS.map((stat) => (
          // flex-col-reverse puts the number above the label visually while
          // keeping the term-before-value order the markup requires.
          <div key={stat.label} className="flex flex-col-reverse items-center text-center">
            <dt className="mt-2 text-sm font-medium text-brand-200">{stat.label}</dt>
            <dd className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {stat.prefix}
              <CountUp
                end={stat.value}
                suffix={stat.suffix}
                separator={stat.separator}
                duration={2.4}
                delay={0.2}
                enableScrollSpy
                scrollSpyOnce
              />
            </dd>
          </div>
        ))}
      </dl>
    </Container>
  </section>
);

export default Statistics;
