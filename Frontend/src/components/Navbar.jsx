import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import logo from "../assets/logo.webp";
import { NAV_LINKS, SECTIONS, SITE } from "../lib/site";
import { useScrolled } from "../hooks/useScrolled";
import { useActiveSection } from "../hooks/useActiveSection";
import Container from "./ui/Container";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const scrolled = useScrolled(8);
  const isHome = pathname === "/";
  const activeSection = useActiveSection(
    SECTIONS.map((s) => s.id),
    { enabled: isHome },
  );

  // The drawer is closed by each link's onClick; this covers the remaining case
  // of the reader navigating with the browser's back/forward buttons.
  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  // Lock background scroll and wire up Escape while the drawer is open
  useEffect(() => {
    if (!menuOpen) {
      document.body.removeAttribute("data-scroll-locked");
      return undefined;
    }

    document.body.setAttribute("data-scroll-locked", "true");
    const onKeyDown = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.removeAttribute("data-scroll-locked");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const isActive = (href) => {
    if (href.startsWith("/#")) return isHome && activeSection === href.slice(2);
    return pathname === href;
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || menuOpen
          ? "border-b border-line bg-surface-0/85 shadow-[0_1px_0_0_rgba(255,255,255,0.04)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <Container className="flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link
          to="/"
          className="flex shrink-0 items-center rounded-lg"
          aria-label={`${SITE.name} home`}
        >
          <img
            src={logo}
            alt={`${SITE.name} logo`}
            width="260"
            height="144"
            className="h-10 w-auto sm:h-11"
          />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  to={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive(link.href)
                      ? "text-ink"
                      : "text-ink-muted hover:text-brand-300"
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-3.5 -bottom-px h-0.5 rounded-full bg-brand-500 transition-transform duration-300 ${
                      isActive(link.href) ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={SITE.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-primary hidden lg:inline-flex"
          >
            Join free
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink transition-colors hover:bg-white/5 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </Container>

      {/* Mobile drawer */}
      <div
        id="mobile-nav"
        // Closed, its links must not catch the Tab key
        inert={!menuOpen}
        className={`overflow-hidden border-line bg-surface-0/95 backdrop-blur-xl transition-[max-height,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          menuOpen ? "max-h-[80vh] border-t opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <Container className="py-4">
          <nav aria-label="Mobile">
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={`flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-semibold transition-colors ${
                      isActive(link.href)
                        ? "bg-white/5 text-ink"
                        : "text-ink-muted hover:bg-white/5 hover:text-brand-300"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href={SITE.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
            className="btn btn-lg btn-primary mt-3 w-full"
          >
            Join free on Discord
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>

          <p className="mt-3 pb-1 text-center text-xs text-ink-subtle">
            Free forever · No card required
          </p>
        </Container>
      </div>
    </header>
  );
};

export default Navbar;
