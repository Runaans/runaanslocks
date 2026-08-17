import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { FAQS } from "../lib/content";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";

const Faq = () => {
  const [active, setActive] = useState(null);
  const baseId = useId();

  return (
    <Section id="faq" className="bg-surface-1" containerSize="narrow">
      <SectionHeading
        eyebrow="FAQ"
        title="Frequently asked questions"
        lead="Everything worth knowing about Runaans Locks before you join."
      />

      <div className="mt-12 flex flex-col gap-3">
        {FAQS.map((item, index) => {
          const isOpen = active === index;
          const panelId = `${baseId}-panel-${index}`;
          const buttonId = `${baseId}-button-${index}`;

          return (
            <div
              key={item.q}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                isOpen ? "border-brand-500/30 bg-surface-2" : "border-line bg-surface-2/60"
              }`}
            >
              <h3>
                <button
                  type="button"
                  id={buttonId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setActive(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                >
                  <span className="text-base font-semibold text-ink sm:text-lg">
                    {item.q}
                  </span>

                  <Plus
                    size={20}
                    aria-hidden="true"
                    className={`shrink-0 text-brand-400 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>
              </h3>

              {/* Animating grid-template-rows between 0fr and 1fr expands to the
                  answer's natural height, so a long answer is never clipped the
                  way a fixed max-height clips it. */}
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 leading-relaxed text-ink-muted sm:px-6">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  );
};

export default Faq;
