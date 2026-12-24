import { FaBasketball, FaFootball, FaFutbol, FaTrophy } from "react-icons/fa6";

const ICONS = { football: FaFootball, basketball: FaBasketball, soccer: FaFutbol };

/** Decorative: the sport is always named in text nearby. */
const SportIcon = ({ sport, size = 16 }) => {
  const Icon = ICONS[sport] ?? FaTrophy;
  return <Icon size={size} aria-hidden="true" />;
};

export default SportIcon;
