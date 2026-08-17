import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";

/**
 * `trail` is ordered root-first and includes the current page as its last
 * entry, which renders as plain text rather than a link.
 */
const Breadcrumbs = ({ trail, className = "" }) => (
  <nav aria-label="Breadcrumb" className={className}>
    <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-subtle">
      {trail.map((crumb, i) => {
        const isLast = i === trail.length - 1;

        return (
          <li key={crumb.href} className="flex items-center gap-1">
            {i > 0 && (
              <ChevronRight size={14} aria-hidden="true" className="shrink-0 opacity-60" />
            )}

            {isLast ? (
              <span aria-current="page" className="font-medium text-ink-muted">
                {crumb.label}
              </span>
            ) : (
              <Link
                to={crumb.href}
                className="inline-flex items-center gap-1.5 rounded px-1 py-0.5 transition-colors hover:text-brand-300"
              >
                {i === 0 && <Home size={14} aria-hidden="true" />}
                {crumb.label}
              </Link>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);

export default Breadcrumbs;
