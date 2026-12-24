import { motion } from "framer-motion";
import { CircleCheck } from "lucide-react";
import { capperById, formatDate, formatUnits } from "../lib/record";
import { accentOf } from "../lib/accents";
import { fadeUp } from "../utility/animation";
import SportIcon from "./ui/SportIcon";

/** One win, drawn like the slip it came from. */
const SlipCard = ({ win }) => {
  const capper = capperById[win.capper];

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border-2 border-win/60 bg-gradient-to-b from-win/[0.13] to-surface-2 p-5">
      <span className="absolute -top-px right-4 rounded-b-lg bg-win px-3 pt-1 pb-1.5 font-display text-[0.6875rem] font-extrabold tracking-[0.08em] text-surface-0">
        WON
      </span>

      <p className="flex items-center gap-2 text-sm font-bold text-win">
        <SportIcon sport={win.sport} />
        {win.odds}
      </p>

      <ul className="mt-4 flex flex-1 flex-col gap-2">
        {win.pick.split(" + ").map((line) => (
          <li key={line} className="flex gap-2.5 leading-snug font-bold text-pretty text-ink">
            <CircleCheck size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-win" />
            {line}
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-win/20 pt-4">
        <p className="text-xs text-ink-muted">
          <span className="flex items-center gap-1.5 font-bold text-ink">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${accentOf(capper).dot}`} />
            {capper.name}
          </span>
          <span className="mt-0.5 block">{formatDate(win.date, { month: "short", day: "numeric" })}</span>
        </p>
        <p className="font-display text-2xl leading-none font-extrabold tracking-tight text-win tabular-nums">
          {formatUnits(win.units)}
        </p>
      </div>
    </article>
  );
};

/** A swipeable row of winning slips on phones, a grid from there up. */
const RecentWins = ({ wins }) => (
  <ul className="-mx-5 mt-5 flex snap-x scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-4">
    {wins.map((w, i) => (
      <motion.li
        key={`${i}-${w.pick}`}
        variants={fadeUp((i % 4) * 0.08)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="w-[17rem] shrink-0 snap-start sm:w-auto"
      >
        <SlipCard win={w} />
      </motion.li>
    ))}
  </ul>
);

export default RecentWins;
