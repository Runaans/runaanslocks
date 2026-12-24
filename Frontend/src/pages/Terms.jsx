import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import Section from "../components/ui/Section";
import PageHeader from "../components/ui/PageHeader";
import { HELPLINES, SITE } from "../lib/site";
import { breadcrumbSchema } from "../lib/schema";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Terms of use", href: "/terms" },
];

// Update whenever the terms below change.
const LAST_UPDATED = "24 December 2026";

const Terms = () => (
  <>
    <Seo
      title="Terms of Use"
      description="The terms that apply when you use the Runaans Locks website and community: age requirements, no guarantee of results, not financial advice, and responsible gambling."
      path="/terms"
      schema={breadcrumbSchema(TRAIL)}
    />

    <PageHeader
      trail={TRAIL}
      size="narrow"
      eyebrow="Legal"
      title="Terms"
      outline="of use"
      lead={`The ground rules for using the ${SITE.name} website and community.`}
    />

    <Section containerSize="narrow">
      <p className="text-sm text-ink-subtle">Last updated: {LAST_UPDATED}</p>

      <div className="prose-page mt-8">
        <h2>Acceptance</h2>
        <p>
          By using this website or joining the {SITE.name} community, you agree
          to these terms. If you do not agree with them, please do not use the
          site or the Discord server.
        </p>

        <h2>Age and eligibility</h2>
        <p>
          You must be of legal gambling age in your jurisdiction to use this
          site or act on anything posted in our community: 19+ in most of
          Canada, 21+ in much of the United States, and different again
          elsewhere. It is your responsibility to know and follow the laws where
          you live. Sports betting is restricted or prohibited in some regions.
        </p>

        <h2>Nothing here is financial advice</h2>
        <p>
          {SITE.name} publishes opinions and analysis about sporting events for
          entertainment and informational purposes. We are not licensed
          financial, investment, or professional advisors, and nothing on this
          site or in our community constitutes financial advice or a
          recommendation to place any particular wager. Every betting decision
          you make is your own.
        </p>

        <h2>No guaranteed results</h2>
        <p>
          Sports betting carries a real risk of financial loss. Picks can and do
          lose. Any results, unit counts, win rates, or member figures shown on
          this site, including the{" "}
          <Link to="/#reviews">reviews members have left</Link>, are historical,
          are frequently self-reported by members, and are not a promise or
          projection of future performance. You may lose money. Never wager more
          than you can comfortably afford to lose.
        </p>

        <h2>Responsible gambling</h2>
        <p>
          If betting stops being entertainment, stop. Free, confidential help is
          open 24/7. We support any member who wants to step away, and you can
          leave the community at any time.
        </p>
        <ul>
          {HELPLINES.map((line) => (
            <li key={line.href}>
              {line.where}:{" "}
              <a href={line.href} target="_blank" rel="noopener noreferrer">
                {line.name}
              </a>
              , {line.phone}
            </li>
          ))}
        </ul>

        <h2>Community conduct</h2>
        <p>
          Our Discord has its own rules, enforced by our moderators. Broadly: no
          harassment, no spam, no self-promotion or pick-selling, and no sharing
          of paid content outside the server. We may remove access for anyone
          who breaks those rules, at our discretion and without notice.
        </p>

        <h2>Third-party services</h2>
        <p>
          Joining routes you through Whop and Discord, and we reference
          sportsbooks including FanDuel, DraftKings, BetMGM, ESPN Bet, and
          Bet365. We do not operate any of them, we are not responsible for
          their availability, pricing, or conduct, and your use of them is
          governed by their own terms.
        </p>

        <h2>Trademarks</h2>
        <p>
          {SITE.name} is not affiliated with, endorsed by, or sponsored by the
          NFL, NBA, MLB, NHL, any team, or any sportsbook. All league, team, and
          sportsbook names and marks belong to their respective owners and are
          referenced only to describe the markets we cover.
        </p>

        <h2>Our content</h2>
        <p>
          The text, design, and branding on this site belong to {SITE.name}.
          Please do not republish, resell, or redistribute our picks or written
          analysis without permission.
        </p>

        <h2>Availability and limitation of liability</h2>
        <p>
          This site and community are provided &ldquo;as is&rdquo;, without
          warranties of any kind. We do not guarantee uninterrupted access, and
          content may change or be removed at any time. To the fullest extent
          allowed by law, {SITE.name} is not liable for any losses, including
          betting losses, arising from your use of this site or our community.
        </p>

        <h2>Changes</h2>
        <p>
          We may update these terms. The current version will always be posted
          here with its &ldquo;last updated&rdquo; date, and continuing to use
          the site means you accept the revised terms.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms? Reach us through our{" "}
          <Link to="/#contact">contact channels</Link>. {SITE.responsePromise}{" "}
          See also our <Link to="/privacy">privacy policy</Link>.
        </p>
      </div>
    </Section>
  </>
);

export default Terms;
