import type { ReactNode } from "react";
import type { PolicyId } from "@/lib/policies";

// Bump each date manually whenever that policy's text actually changes.
const PRIVACY_LAST_UPDATED = "April 27, 2026";
const TERMS_LAST_UPDATED = "April 27, 2026";

const CONTACT_EMAIL = "info@antibroadcasting.com";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8 last:mb-0">
      <h3 className="text-lg font-semibold text-text-primary mb-3">{title}</h3>
      {children}
    </section>
  );
}

function BulletList({ children }: { children: ReactNode }) {
  return <ul className="list-disc pl-6 mt-3 space-y-2">{children}</ul>;
}

function EmailLink() {
  return (
    <a
      href={`mailto:${CONTACT_EMAIL}`}
      className="font-medium text-text-primary underline underline-offset-2 hover:text-text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {CONTACT_EMAIL}
    </a>
  );
}

function PrivacyContent() {
  return (
    <>
      <Section title="Information We Collect">
        <p>We collect information you provide directly to us when you:</p>
        <BulletList>
          <li>Request a quote through our contact form</li>
          <li>Email us with inquiries</li>
          <li>Call us by phone</li>
          <li>Visit our website (usage data via cookies)</li>
        </BulletList>
      </Section>

      <Section title="How We Use Your Information">
        <p>We use the information we collect to:</p>
        <BulletList>
          <li>Respond to your inquiries and provide quotes</li>
          <li>Process and fulfill your screen printing orders</li>
          <li>Communicate with you about your project</li>
          <li>Improve our website and services</li>
        </BulletList>
      </Section>

      <Section title="Information Sharing">
        <p>
          We do not sell, trade, or rent your personal information to third
          parties. We may share your information with:
        </p>
        <BulletList>
          <li>Service providers who assist in operating our business</li>
          <li>Legal authorities when required by law</li>
        </BulletList>
      </Section>

      <Section title="Data Security">
        <p>
          We implement appropriate technical and organizational measures to
          protect your personal information against unauthorized access,
          alteration, or destruction.
        </p>
      </Section>

      <Section title="Your Rights">
        <p>You have the right to:</p>
        <BulletList>
          <li>Access your personal information</li>
          <li>Request correction of inaccurate information</li>
          <li>Request deletion of your information</li>
          <li>Opt out of marketing communications</li>
        </BulletList>
      </Section>

      <Section title="Contact Us">
        <p>
          If you have questions about this Privacy Policy, please contact us at{" "}
          <EmailLink />.
        </p>
      </Section>
    </>
  );
}

function TermsContent() {
  return (
    <>
      <Section title="1. Acceptance of Terms">
        <p>
          By accessing or using Antibroadcasting&apos;s website and services,
          you agree to be bound by these Terms of Service. If you do not agree
          to these terms, please do not use our services.
        </p>
      </Section>

      <Section title="2. Services">
        <p>
          Antibroadcasting provides custom screen printing services including
          but not limited to:
        </p>
        <BulletList>
          <li>Custom apparel printing (t-shirts, hoodies, etc.)</li>
          <li>Promotional merchandise</li>
          <li>Event and band merchandise</li>
          <li>Design consultation services</li>
        </BulletList>
      </Section>

      <Section title="3. Orders and Payment">
        <p>
          All orders require a minimum quantity as specified in our quotes.
          Payment terms are as follows:
        </p>
        <BulletList>
          <li>A deposit may be required to begin production</li>
          <li>Full payment is due before order shipment or pickup</li>
          <li>Quotes are valid for 30 days unless otherwise specified</li>
          <li>Prices are subject to change based on material costs</li>
        </BulletList>
      </Section>

      <Section title="4. Turnaround Time">
        <p>
          Standard turnaround time is 7-10 business days from approval of final
          artwork and receipt of deposit (if required). Rush orders may be
          available for an additional fee. We are not responsible for delays
          caused by:
        </p>
        <BulletList>
          <li>Delayed artwork approval</li>
          <li>Stock availability issues</li>
          <li>Shipping carrier delays</li>
          <li>Force majeure events</li>
        </BulletList>
      </Section>

      <Section title="5. Artwork and Copyright">
        <p>By providing artwork for printing, you represent and warrant that:</p>
        <BulletList>
          <li>You own the rights to the artwork or have permission to use it</li>
          <li>The artwork does not infringe on any third-party rights</li>
          <li>
            You grant us a limited license to use the artwork solely for
            production
          </li>
        </BulletList>
      </Section>

      <Section title="6. Cancellations and Returns">
        <p>
          Orders may be cancelled before production begins. Once production has
          started, orders cannot be cancelled. Due to the custom nature of our
          products, all sales are final. We will address any quality issues on
          a case-by-case basis.
        </p>
      </Section>

      <Section title="7. Limitation of Liability">
        <p>
          Antibroadcasting&apos;s liability is limited to the value of the
          order in question. We are not liable for indirect, incidental, or
          consequential damages.
        </p>
      </Section>

      <Section title="8. Contact Information">
        <p>
          For questions about these Terms of Service, please contact us at{" "}
          <EmailLink />.
        </p>
      </Section>
    </>
  );
}

export const POLICIES: Record<
  PolicyId,
  {
    /** Short label for the tab. */
    tabLabel: string;
    /** Heading shown above the policy text. */
    title: string;
    lastUpdated: string;
    Content: () => ReactNode;
  }
> = {
  privacy: {
    tabLabel: "Privacy",
    title: "Privacy Policy",
    lastUpdated: PRIVACY_LAST_UPDATED,
    Content: PrivacyContent,
  },
  terms: {
    tabLabel: "Terms",
    title: "Terms of Service",
    lastUpdated: TERMS_LAST_UPDATED,
    Content: TermsContent,
  },
};
