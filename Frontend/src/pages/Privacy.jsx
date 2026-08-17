import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import Section from "../components/ui/Section";
import PageHeader from "../components/ui/PageHeader";
import { SITE } from "../lib/site";
import { breadcrumbSchema } from "../lib/schema";

const TRAIL = [
  { label: "Home", href: "/" },
  { label: "Privacy policy", href: "/privacy" },
];

// Update whenever the policy text below changes.
const LAST_UPDATED = "17 August 2026";

const Privacy = () => (
  <>
    <Seo
      title="Privacy Policy"
      description="How Runaans Locks handles your data: what we collect, the analytics we use, the third-party services involved, and how to get in touch about your information."
      path="/privacy"
      schema={breadcrumbSchema(TRAIL)}
    />

    <PageHeader
      trail={TRAIL}
      size="narrow"
      eyebrow="Legal"
      title="Privacy policy"
      lead={`How ${SITE.name} handles information when you visit this site or join the community.`}
    />

    <Section containerSize="narrow">
      <p className="text-sm text-ink-subtle">Last updated: {LAST_UPDATED}</p>

      <div className="prose-page mt-8">
        <h2>The short version</h2>
        <p>
          This website does not have accounts, logins, or checkout. We do not
          ask you for personal information, and there is no form on this site
          that collects it. What we do collect is anonymous, aggregated traffic
          data so we know which pages are useful.
        </p>

        <h2>What we collect</h2>
        <h3>Analytics</h3>
        <p>
          We use Vercel Analytics and Vercel Speed Insights to measure page
          views and loading performance. These tools are privacy-focused: they
          do not use cookies, do not fingerprint your device, and do not build a
          profile of you across sites. They record coarse, aggregated signals
          such as the page visited, the referring site, approximate country,
          device type, and browser.
        </p>

        <h3>Server logs</h3>
        <p>
          Our host, Vercel, keeps standard request logs that may include your IP
          address, for a limited period, to operate the service and protect it
          from abuse.
        </p>

        <h3>What we do not collect</h3>
        <ul>
          <li>No names, email addresses, or phone numbers.</li>
          <li>No payment or financial information — this site takes no payments.</li>
          <li>No betting account details or sportsbook credentials.</li>
          <li>No advertising or cross-site tracking cookies.</li>
        </ul>

        <h2>Services we link out to</h2>
        <p>
          Joining the community takes you to Whop and then to Discord. Our
          social links take you to Instagram, TikTok, and X. Once you leave this
          site, the privacy policy of that service applies to whatever you do
          there — including any account you create, message you send, or payment
          you make. We have no control over those services and this policy does
          not cover them.
        </p>

        <h2>Cookies</h2>
        <p>
          This site sets no advertising or tracking cookies of its own. Third
          parties you navigate to may set their own — check their policies.
        </p>

        <h2>How the information is used</h2>
        <ul>
          <li>To understand which pages people find useful and improve them.</li>
          <li>To spot and fix performance and reliability problems.</li>
          <li>To protect the site from abuse.</li>
        </ul>
        <p>
          We do not sell your information, and we do not share it with
          advertisers.
        </p>

        <h2>Data retention</h2>
        <p>
          Aggregated analytics are retained by our analytics provider under
          their standard retention schedule. Because the data is aggregated and
          not tied to an identifier we control, we cannot isolate an individual
          visitor&apos;s records within it.
        </p>

        <h2>Your rights</h2>
        <p>
          Depending on where you live, you may have rights to access, correct,
          or delete personal information a business holds about you. Since this
          site does not hold identifiable information about visitors, there is
          usually nothing for us to retrieve — but if you believe we hold
          something about you, get in touch and we will look into it.
        </p>

        <h2>Age requirement</h2>
        <p>
          This site is intended for adults of legal betting age in their
          jurisdiction. It is not directed at children, and we do not knowingly
          collect information from anyone under the legal age to gamble where
          they live.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          If this policy changes, the updated version will be posted here with a
          new &ldquo;last updated&rdquo; date.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy? Reach us through any channel listed on
          our{" "}
          <Link to="/#contact">contact section</Link> — {SITE.responsePromise}{" "}
          You may also want to read our{" "}
          <Link to="/terms">terms of use</Link>.
        </p>
      </div>
    </Section>
  </>
);

export default Privacy;
