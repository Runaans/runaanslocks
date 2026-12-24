import Breadcrumbs from "../Breadcrumbs";
import Container from "./Container";

/** Shared masthead for every non-landing route: breadcrumbs, title, lead. */
const PageHeader = ({ eyebrow, title, outline, lead, trail, size = "default", children }) => (
  <header className="relative isolate overflow-hidden border-b border-line pt-12 pb-14 sm:pt-16 sm:pb-16">
    <div
      aria-hidden="true"
      className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(139,92,255,0.16),transparent_60%)]"
    />

    <Container size={size}>
      {trail && <Breadcrumbs trail={trail} className="mb-8" />}

      {eyebrow && <p className="eyebrow">{eyebrow}</p>}

      <h1 className="headline mt-4 max-w-3xl text-4xl text-ink sm:text-5xl lg:text-6xl">
        {title}
        {outline && <span className="headline-outline block">{outline}</span>}
      </h1>

      {lead && (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
          {lead}
        </p>
      )}

      {children}
    </Container>
  </header>
);

export default PageHeader;
