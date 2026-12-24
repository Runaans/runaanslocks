/** The small green "this is live" light. Decorative. */
const LiveDot = () => (
  <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-win opacity-60" />
    <span className="relative inline-flex h-2 w-2 rounded-full bg-win" />
  </span>
);

export default LiveDot;
