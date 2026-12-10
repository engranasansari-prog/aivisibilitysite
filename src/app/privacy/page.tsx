import type { Metadata } from "next";
import Link from "next/link";
import ArticleShell from "@/components/ArticleShell";
import { BRAND } from "@/lib/theme";
import { LEGAL_ADDRESS, LEGAL_UPDATED, PAYMENT_PROVIDER, SELLER } from "@/lib/legal";
import { UMAMI_ID } from "@/lib/analytics";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND} collects, uses and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Privacy Policy"
      lede={`Last updated: ${LEGAL_UPDATED}. The short version: we collect the minimum we need to run the service, we don't sell your data, and you can ask us to delete it.`}
    >
      <h2>Who we are</h2>
      <p>
        {BRAND} is run by {SELLER}, who decides how your personal data is used (the “controller”).{" "}
        {LEGAL_ADDRESS
          ? `Postal address: ${LEGAL_ADDRESS}.`
          : "Our postal address is available on request."}{" "}
        For anything about your data, use the <Link href="/contact">contact page</Link>.
      </p>

      <h2>What we collect, and why</h2>
      <ul>
        <li>
          <strong>What you ask us to check:</strong> your domain, business name and category, and
          any competitors you name. We use these to run your scan or audit, because you asked us
          to.
        </li>
        <li>
          <strong>Contact details:</strong> your name, email, company or website, and your message,
          when you ask for a report, place an order, book a call, or join a waitlist or newsletter.
          We use them to reply, deliver what you asked for and, only if you signed up for it, send
          the newsletter. Asking for a report does not put you on a mailing list.
        </li>
        <li>
          <strong>Order and payment details:</strong> your name, email, what you ordered, and the
          record of your payment that our payment provider shares with us (amount, date and
          status). We use them to send your payment link, deliver your order and keep the
          accounting records the law requires.
        </li>
        <li>
          <strong>Technical data:</strong> your IP address, used briefly to stop abuse such as
          automated scanning. This protects the service, which is in both your interest and ours.
        </li>
        {UMAMI_ID ? (
          <li>
            <strong>Visit statistics:</strong> which pages are read, the site that sent you, and
            your browser, device type and country, counted with Umami, which sets no cookies and
            doesn’t identify you. We use the totals to see what visitors find useful.
          </li>
        ) : null}
      </ul>

      <h2>Who we share it with</h2>
      <ul>
        <li>
          <strong>{PAYMENT_PROVIDER.name}</strong> takes payments for us. When we send you a
          payment link, {PAYMENT_PROVIDER.name} receives your name, email and the amount, collects
          your payment details directly on its own page, and processes them under its own{" "}
          <a href={PAYMENT_PROVIDER.privacy}>privacy policy</a>. We never see your card number.
        </li>
        <li>
          <strong>AI providers</strong> (Google, OpenAI, Anthropic and xAI) receive your domain,
          business details and the questions we ask about it, so their assistants can answer. They
          do not receive your email or contact details.
        </li>
        <li>
          <strong>Service providers</strong> that run the site, send email and store enquiries and
          orders, such as our hosting company, email provider and database provider
          {UMAMI_ID ? ", and Umami, which counts visits" : ""}.
        </li>
        <li>
          <strong>Professional advisers and authorities</strong>, such as an accountant, or a
          regulator where the law requires it.
        </li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>How long we keep it</h2>
      <ul>
        <li>Scan results are cached for up to 24 hours, so a repeat scan is instant.</li>
        <li>Abuse-prevention counters tied to your IP address are cleared within a day.</li>
        <li>
          Emails and order records are kept while we work together, and afterwards as long as tax
          and accounting law requires.
        </li>
        <li>Newsletter details are kept until you unsubscribe.</li>
      </ul>

      <h2>Your rights</h2>
      <p>
        You can ask to see, correct or delete your data, object to how we use it, or withdraw
        consent you gave, at any time through our <Link href="/contact">contact form</Link>. We
        reply within one month. If you are in a place with specific privacy laws (for example
        California’s CCPA/CPRA or the EU and UK GDPR), we honor the rights those laws give you,
        including your right to complain to your local data protection authority.
      </p>

      <h2>Where your data goes</h2>
      <p>
        The companies above run their services in the United States and other countries, so your
        data may be processed outside the country you live in. We only use providers that protect
        it with appropriate safeguards.
      </p>

      <h2>Security</h2>
      <p>
        Everything travels over HTTPS, and access to your data is limited to what’s needed to
        serve you. Our <Link href="/security">security page</Link> has the details.
      </p>

      <h2>Cookies</h2>
      <p>
        We don’t use advertising or tracking cookies
        {UMAMI_ID ? ", and our visit statistics use none at all" : ""}. The payment page you
        open from a payment link is run by {PAYMENT_PROVIDER.name} and may set the cookies it needs
        to take a payment safely.
      </p>

      <h2>Changes and contact</h2>
      <p>
        If we change this policy, we’ll update the date at the top. Privacy questions? Reach us
        through the <Link href="/contact">contact page</Link>.
      </p>
    </ArticleShell>
  );
}
