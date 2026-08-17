/**
 * The one horizontal rhythm used site-wide. Every section is laid out inside a
 * Container so gutters and max-widths never drift between pages.
 */
const WIDTHS = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
};

const Container = ({ size = "default", className = "", as: Tag = "div", ...rest }) => (
  <Tag
    className={`mx-auto w-full ${WIDTHS[size] ?? WIDTHS.default} px-5 sm:px-8 ${className}`}
    {...rest}
  />
);

export default Container;
