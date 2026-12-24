import { Fragment } from "react";
import { Link } from "react-router-dom";
import { FaInstagram, FaTiktok } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { ArrowUpRight } from "lucide-react";
import logo from "../assets/logo.webp";
import { HELPLINES, SITE } from "../lib/site";
import Container from "./ui/Container";

const SOCIAL_ICONS = {
  instagram: FaInstagram,
  tiktok: FaTiktok,
  x: FaXTwitter,
};

const FOOTER_NAV = [
  {
    heading: "Explore",
    links: [
      { label: "Full record", to: "/record" },
      { label: "Runaans", to: "/runaans" },
      { label: "Gamba", to: "/gamba" },
      { label: "Free NFL and NBA props", to: "/free-player-props-discord" },
      { label: "Features", to: "/#features" },
      { label: "Reviews", to: "/#reviews" },
      { label: "Pricing", to: "/#pricing" },
    ],
  },
  {
    heading: "Community",
    links: [
      { label: "About us", to: "/#about" },
      { label: "FAQ", to: "/#faq" },
      { label: "Contact", to: "/#contact" },
      { label: "Getting started", to: "/thank-you" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms of use", to: "/terms" },
    ],
  },
];

const Footer = () => (
  <footer className="border-t border-line bg-surface-1">
    <Container className="py-14 sm:py-16">
      <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-8">
        {/* Brand */}
        <div className="max-w-sm">
          <Link to="/" className="inline-flex rounded-lg" aria-label={`${SITE.name} home`}>
            <img
              src={logo}
              alt={`${SITE.name} logo`}
              width="260"
              height="144"
              className="h-12 w-auto"
            />
          </Link>

          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            Daily data-driven picks, transparent unit tracking, and a community
            of bettors who share what actually works.
          </p>

          <ul className="mt-5 flex items-center gap-2">
            {Object.entries(SITE.socials).map(([key, href]) => {
              const Icon = SOCIAL_ICONS[key];
              const label = key === "x" ? "X (Twitter)" : key[0].toUpperCase() + key.slice(1);

              return (
                <li key={key}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${SITE.name} on ${label}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink-muted transition-colors hover:border-line-strong hover:bg-white/5 hover:text-brand-300"
                  >
                    <Icon aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Link columns */}
        {FOOTER_NAV.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="label">
              {column.heading}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-ink-muted transition-colors hover:text-brand-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* Join strip */}
      <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-brand-500/25 bg-brand-500/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="card-title">Ready to tail your first pick?</p>
          <p className="mt-1 text-sm text-ink-muted">
            Joining takes under a minute.
          </p>
        </div>

        <a
          href={SITE.joinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-md btn-primary shrink-0"
        >
          Join free on Discord
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>

      {/* Legal */}
      <div className="mt-10 border-t border-line pt-6">
        <p className="text-xs leading-relaxed text-ink-subtle">
          Must be of legal betting age in your jurisdiction. Sports betting
          involves financial risk. Nothing on this site is financial advice, and
          past results never guarantee future ones. Only wager what you can
          afford to lose. If gambling stops being fun, free help is open 24/7:{" "}
          {HELPLINES.map((line, i) => (
            <Fragment key={line.href}>
              {i > 0 && " or "}
              <a
                href={line.href}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-brand-300"
              >
                {line.name}
              </a>{" "}
              at {line.phone} ({line.where})
            </Fragment>
          ))}
          .
        </p>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {/* On January 1 the page may still say last year until the next build */}
          <p suppressHydrationWarning className="text-xs text-ink-subtle">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <p className="text-xs text-ink-subtle">
            Not affiliated with the NFL, NBA, MLB, NHL, or any sportsbook.
          </p>
        </div>
      </div>
    </Container>
  </footer>
);

export default Footer;
