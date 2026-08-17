import Container from "./Container";

/** Consistent vertical rhythm for every top-level band of the page. */
const Section = ({
  id,
  className = "",
  containerSize = "default",
  containerClassName = "",
  children,
  ...rest
}) => (
  <section
    id={id}
    className={`py-20 sm:py-24 lg:py-28 ${className}`}
    {...rest}
  >
    <Container size={containerSize} className={containerClassName}>
      {children}
    </Container>
  </section>
);

export default Section;
