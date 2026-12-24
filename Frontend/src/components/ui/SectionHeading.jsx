import Reveal from "./Reveal";

/**
 * Eyebrow + title + optional lead paragraph, used by every landing section.
 * outline is the second half of the title, drawn as an outline.
 */
const SectionHeading = ({
  eyebrow,
  title,
  outline,
  lead,
  align = "center",
  className = "",
  as: Tag = "h2",
}) => {
  const centered = align === "center";

  return (
    <Reveal
      className={`${centered ? "mx-auto max-w-3xl text-center" : "max-w-2xl"} ${className}`}
    >
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}

      <Tag className="headline mt-4 text-4xl text-ink sm:text-5xl lg:text-6xl">
        {title}
        {outline && <span className="headline-outline block">{outline}</span>}
      </Tag>

      {lead && (
        <p className="mt-5 text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
          {lead}
        </p>
      )}
    </Reveal>
  );
};

export default SectionHeading;
