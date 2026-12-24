import { Component } from "react";
import { SITE } from "../lib/site";

/** If the app ever breaks, visitors get a way forward instead of a blank page. */
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
        <h1 className="headline text-4xl text-ink sm:text-5xl">
          Something <span className="headline-outline">broke</span>
        </h1>
        <p className="max-w-md text-ink-muted">Reload the page, or head straight to the Discord.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="btn btn-lg btn-secondary">
            Reload
          </button>
          <a href={SITE.joinUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-primary">
            Join free on Discord
          </a>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
