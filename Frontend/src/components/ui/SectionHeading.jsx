import Reveal from "./Reveal";

/** Eyebrow + title + optional lead paragraph, used by every landing section. */
const SectionHeading = ({
  eyebrow,
  title,
  lead,
  align = "center",
  className = "",
  as: Tag = "h2",
}) => {
  const centered = align === "center";

  return (
    <Reveal
      className={`${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}
    >
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}

      <Tag className="mt-4 text-3xl font-extrabold tracking-tight text-balance text-ink sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
        {title}
      </Tag>

      {lead && (
        <p className="mt-4 text-base leading-relaxed text-pretty text-ink-muted sm:text-lg">
          {lead}
        </p>
      )}
    </Reveal>
  );
};

export default SectionHeading;
