import SliderModule from "react-slick";
import { Star, Quote } from "lucide-react";
import { TESTIMONIALS } from "../lib/content";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";

// An older package: Vite 8 hands over its wrapper, with the component inside
const Slider = SliderModule.default ?? SliderModule;

const Stars = ({ label }) => (
  <div className="flex items-center gap-0.5" role="img" aria-label={label}>
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} size={15} aria-hidden="true" className="fill-amber-400 text-amber-400" />
    ))}
  </div>
);

const ReviewCard = ({ item }) => (
  <figure className="card flex h-full flex-col p-6">
    <Quote size={22} aria-hidden="true" className="text-brand-400/50" />

    <blockquote className="mt-4 flex-1 leading-relaxed text-pretty text-ink-muted">
      {item.text}
    </blockquote>

    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
      <img
        src={item.img}
        alt={item.imgAlt}
        width="44"
        height="44"
        loading="lazy"
        decoding="async"
        className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-line-strong"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
        <p className="truncate text-xs text-ink-subtle">{item.handle}</p>
      </div>
      <div className="ml-auto shrink-0">
        <Stars label={`5 out of 5 stars from ${item.name}`} />
      </div>
    </figcaption>
  </figure>
);

const SLIDER_SETTINGS = {
  dots: true,
  arrows: false,
  infinite: true,
  speed: 600,
  slidesToShow: 3,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 4000,
  pauseOnHover: true,
  pauseOnFocus: true,
  responsive: [{ breakpoint: 1024, settings: { slidesToShow: 2 } }],
};

const Reviews = () => (
  <Section id="reviews" className="bg-surface-1">
    <SectionHeading
      eyebrow="Reviews"
      title="What members"
      outline="actually say"
      lead="Unedited feedback from the Runaans Locks Discord."
    />

    {/* Mobile: a simple stack reads better than a carousel on a narrow screen */}
    <div className="mt-12 flex flex-col gap-4 md:hidden">
      {TESTIMONIALS.map((item) => (
        <ReviewCard key={item.id} item={item} />
      ))}
    </div>

    {/* Tablet and up: carousel */}
    <div className="mt-12 hidden md:block">
      <Slider {...SLIDER_SETTINGS}>
        {TESTIMONIALS.map((item) => (
          <div key={item.id} className="h-full px-2.5 pb-1">
            <ReviewCard item={item} />
          </div>
        ))}
      </Slider>
    </div>
  </Section>
);

export default Reviews;
