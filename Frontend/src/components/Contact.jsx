import { Link } from "react-router-dom";
import { FaInstagram, FaTiktok } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { ArrowUpRight, Clock, MessageCircle, Mail } from "lucide-react";
import { SITE } from "../lib/site";
import Section from "./ui/Section";
import SectionHeading from "./ui/SectionHeading";

const CHANNELS = [
  {
    key: "discord",
    Icon: MessageCircle,
    label: "Discord",
    detail: "Fastest route — ask in the community channels",
    href: SITE.joinUrl,
  },
  {
    key: "instagram",
    Icon: FaInstagram,
    label: "Instagram",
    detail: "@runaanslocks",
    href: SITE.socials.instagram,
  },
  {
    key: "x",
    Icon: FaXTwitter,
    label: "X (Twitter)",
    detail: "@RunaansLocks",
    href: SITE.socials.x,
  },
  {
    key: "tiktok",
    Icon: FaTiktok,
    label: "TikTok",
    detail: "@runaanslocks",
    href: SITE.socials.tiktok,
  },
];

const Contact = () => (
  <Section id="contact">
    <SectionHeading
      eyebrow="Contact"
      title="Talk to a real person"
      lead="No ticket queue and no bot. Reach out on whichever channel you already use."
    />

    {/* Response time promise */}
    <div className="mx-auto mt-8 flex max-w-md items-center justify-center gap-2.5 rounded-full border border-brand-500/25 bg-brand-500/10 px-5 py-2.5">
      <Clock size={16} aria-hidden="true" className="shrink-0 text-brand-300" />
      <p className="text-sm font-medium text-brand-100">{SITE.responsePromise}</p>
    </div>

    <ul className="mt-12 grid gap-4 sm:grid-cols-2">
      {CHANNELS.map(({ key, Icon, label, detail, href }) => (
        // min-w-0: a grid item defaults to min-width:auto, which would let the
        // no-wrap truncated text below push the track wider than the viewport.
        <li key={key} className="min-w-0">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="card card-interactive flex items-center gap-4 p-5"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300 ring-1 ring-brand-400/20">
              <Icon size={19} aria-hidden="true" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{label}</span>
              <span className="block truncate text-sm text-ink-muted">{detail}</span>
            </span>

            <ArrowUpRight
              size={17}
              aria-hidden="true"
              className="shrink-0 text-ink-subtle"
            />
          </a>
        </li>
      ))}

      {SITE.email && (
        <li className="min-w-0">
          <a href={`mailto:${SITE.email}`} className="card card-interactive flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300 ring-1 ring-brand-400/20">
              <Mail size={19} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">Email</span>
              <span className="block truncate text-sm text-ink-muted">{SITE.email}</span>
            </span>
          </a>
        </li>
      )}
    </ul>

    <p className="mt-8 text-center text-sm text-ink-subtle">
      Already joined?{" "}
      <Link to="/thank-you" className="text-brand-300 underline underline-offset-4 hover:text-brand-200">
        Here is how to get started
      </Link>{" "}
      in your first five minutes.
    </p>
  </Section>
);

export default Contact;
