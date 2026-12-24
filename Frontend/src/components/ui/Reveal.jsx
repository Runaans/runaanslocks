import { motion } from "framer-motion";
import { fadeUp } from "../../utility/animation";

/** Fades its content up the first time it scrolls into view. */
const Reveal = ({ delay = 0, children, ...rest }) => (
  <motion.div
    variants={fadeUp(delay)}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.15 }}
    {...rest}
  >
    {children}
  </motion.div>
);

export default Reveal;
