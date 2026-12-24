/**
 * Per-capper accent colours. Runaans carries the brand violet; Gamba gets the
 * gold that name shows in the Discord. Profit itself is always green, so these
 * only ever mark who a number belongs to.
 */
export const ACCENTS = {
  violet: {
    chart: "var(--color-capper-violet)",
    bar: "bg-capper-violet",
    dot: "bg-capper-violet",
    glow: "bg-brand-500/30",
    text: "text-brand-200",
    border: "hover:border-brand-400/40",
  },
  gold: {
    chart: "var(--color-capper-gold)",
    bar: "bg-capper-gold",
    dot: "bg-capper-gold",
    glow: "bg-amber-400/20",
    text: "text-amber-200",
    border: "hover:border-amber-300/40",
  },
};

export const accentOf = (capper) => ACCENTS[capper?.accent] ?? ACCENTS.violet;
