import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { formatUnits } from "../../lib/record";

/**
 * A total that counts up from zero the first time it is seen. The final figure
 * is always in the markup: it holds the width so nothing shifts, and it is
 * what screen readers and search engines get. The moving copy starts empty, so
 * the page never reads as zero.
 */
const LiveUnits = ({ value, duration = 1.6, format = formatUnits }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const still = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (still) {
      el.textContent = format(value);
      return undefined;
    }
    if (!inView) {
      el.textContent = format(0);
      return undefined;
    }
    const run = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = format(v);
      },
    });
    return () => run.stop();
  }, [inView, still, value, duration, format]);

  return (
    <span className="relative inline-block">
      <span className="live-total opacity-0">{format(value)}</span>
      <span ref={ref} aria-hidden="true" className="absolute inset-0" />
    </span>
  );
};

export default LiveUnits;
