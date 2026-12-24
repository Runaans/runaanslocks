const SIZES = {
  md: "h-9 w-9",
  lg: "h-14 w-14",
};

/** Runaans: his dog, brown with a white blaze. */
const Dog = () => (
  <>
    <rect width="64" height="64" fill="#6830d4" />
    <path d="M12 64c1-10 9-15 20-15s19 5 20 15z" fill="#f7efe6" />
    <path d="M12 33 9 10.500c-.2-1.8 1.6-3 3.2-2.200L29 18z" fill="#9a5226" />
    <path d="m52 33 3-22.500c.2-1.8-1.6-3-3.2-2.200L35 18z" fill="#9a5226" />
    <path d="m15 27-1.7-12.500L24 20z" fill="#e3a58a" />
    <path d="m49 27 1.7-12.500L40 20z" fill="#e3a58a" />
    <path d="M32 14c12 0 20 8 20 19.500C52 46 43 54 32 54s-20-8-20-20.500C12 22 20 14 32 14" fill="#c8743a" />
    <path
      d="M32 14c2 0 3.2.2 3.6 1 .8 6 1 12 3.9 16.5 3.5 2.5 5.5 6 5.5 10C45 49.5 39 54 32 54s-13-4.5-13-12.500c0-4 2-7.5 5.5-10C27.4 27 27.6 21 28.4 15c.4-.8 1.6-1 3.6-1"
      fill="#fffaf3"
    />
    <circle cx="21.5" cy="31" r="3.3" fill="#23130b" />
    <circle cx="42.5" cy="31" r="3.3" fill="#23130b" />
    <circle cx="22.7" cy="29.8" r="1.1" fill="#fff" />
    <circle cx="43.7" cy="29.8" r="1.1" fill="#fff" />
    <path d="M28 45h8v3.500a4 4 0 0 1-8 0z" fill="#ee7f8e" />
    <path
      d="M32 40v4.500m-7-.5c1.5 2.5 5.5 2.8 7 .5 1.5 2.3 5.5 2 7-.5"
      fill="none"
      stroke="#23130b"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path d="M27.5 36.800c0-1.8 2-2.6 4.5-2.600s4.5.8 4.5 2.600c0 2-2.7 4.2-4.5 4.200s-4.5-2.2-4.5-4.2" fill="#23130b" />
  </>
);

const Pips = ({ at }) => at.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.7" fill="#2b1a05" />);

/** Gamba: a pair of dice showing seven. */
const Dice = () => (
  <>
    <rect width="64" height="64" fill="#e2a019" />
    <g transform="rotate(14 43 24)">
      <rect x="30" y="13" width="26" height="26" rx="5.5" fill="#b87a08" />
      <rect x="30" y="10.5" width="26" height="26" rx="5.5" fill="#fff3d6" />
      <Pips at={[[37, 17.5], [49, 29.5]]} />
    </g>
    <g transform="rotate(-13 25 38)">
      <rect x="10" y="26" width="30" height="30" rx="6" fill="#b87a08" />
      <rect x="10" y="23" width="30" height="30" rx="6" fill="#fffdf7" />
      <Pips at={[[17.5, 30.5], [32.5, 30.5], [25, 38], [17.5, 45.5], [32.5, 45.5]]} />
    </g>
  </>
);

const FACES = { runaans: Dog, gamba: Dice };

/** Decorative: the capper's name is always printed beside it. */
const CapperAvatar = ({ capper, size = "md" }) => {
  const Face = FACES[capper.id];

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 rounded-full ${SIZES[size]}`}>
      <Face />
    </svg>
  );
};

export default CapperAvatar;
