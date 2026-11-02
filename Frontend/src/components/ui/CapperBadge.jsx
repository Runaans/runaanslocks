import { accentOf } from "../../lib/accents";

const SIZES = {
  sm: "h-6 w-6 rounded-md text-[0.6875rem]",
  md: "h-9 w-9 rounded-xl text-sm",
  lg: "h-12 w-12 rounded-2xl text-lg",
};

/** A monogram tile. Decorative: the capper's name is always printed beside it. */
const CapperBadge = ({ capper, size = "md" }) => (
  <span
    aria-hidden="true"
    className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br font-display font-extrabold text-white ring-1 ${SIZES[size]} ${accentOf(capper).badge}`}
  >
    {capper.name.charAt(0)}
  </span>
);

export default CapperBadge;
