import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { formatUnits } from "../../lib/record";

/**
 * A unit total that counts up from zero the first time it is seen. The final
 * figure is always in the markup: it holds the width so nothing shifts, and
 * it is what screen readers get.
 */
const LiveUnits = ({ value, duration = 1.6 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const still = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (still) {
      el.textContent = formatUnits(value);
      return undefined;
    }
    if (!inView) return undefined;
    const run = animate(0, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = formatUnits(v);
      },
    });
    return () => run.stop();
  }, [inView, still, value, duration]);

  return (
    <span className="relative inline-block">
      <span className="opacity-0">{formatUnits(value)}</span>
      <span ref={ref} aria-hidden="true" className="absolute inset-0">
        {formatUnits(0)}
      </span>
    </span>
  );
};

export default LiveUnits;
