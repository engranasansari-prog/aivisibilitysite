import { AUDIT_PRICE } from "@/lib/prices";
import Link from "next/link";
import Via from "@/components/via/Via";

/**
 * Pricing hero art: what the $199 audit actually is — three of its pages
 * fanned out (why competitors win, the fact-check, the written fixes), with
 * the price tag on top. Content mirrors /sample-audit, which it links to.
 * Every business named is made up.
 */
export default function PricingArt() {
  return (
    <div className="art art-pricing">
      <div className="art-glow" aria-hidden="true" />
      <div className="art-dots" aria-hidden="true" />

      <div
        className="pr-stack"
        role="img"
        aria-label={`Example pages from the ${AUDIT_PRICE} AI Visibility Audit: which websites the assistants read and whether they name you, a fact-check of what each assistant says, and your fixes written out.`}
      >
        <div className="pr-doc pr-doc-3" aria-hidden="true">
          <div className="pr-doc-h">
            <span className="pr-n">7</span>Your fixes, written
          </div>
          <div className="pr-code">
            <span># Northwind Coffee Roasters</span>
            <span>&gt; Small-batch roaster in East Austin…</span>
            <span>## Key pages</span>
            <span>- [Subscriptions](/subscriptions)</span>
            <span>- [Wholesale](/wholesale)</span>
          </div>
        </div>
        <div className="pr-doc pr-doc-2" aria-hidden="true">
          <div className="pr-doc-h">
            <span className="pr-n">5</span>What AI believes about you
          </div>
          <ul className="pr-rows">
            <li>
              <span className="pr-pill is-bad">Wrong</span>Open daily, 7am–7pm
            </li>
            <li>
              <span className="pr-pill is-good">Right</span>Roasts in Austin, TX
            </li>
            <li>
              <span className="pr-pill is-bad">Wrong</span>Subscriptions from $15
            </li>
          </ul>
        </div>
        <div className="pr-doc pr-doc-1" aria-hidden="true">
          <div className="pr-doc-h">
            <span className="pr-n">4</span>Why AI picks your competitors
          </div>
          <ul className="pr-rows">
            <li>
              <b>yelp.com</b>
              <span className="pr-pill is-good">Names you</span>
            </li>
            <li>
              <b>reddit.com</b>
              <span className="pr-pill is-bad">Doesn’t</span>
            </li>
            <li>
              <b>tripadvisor.com</b>
              <span className="pr-pill is-bad">Doesn’t</span>
            </li>
          </ul>
          <div className="pr-doc-foot">3 more sites read · 40 answers</div>
        </div>
      </div>

      <div className="art-chip pr-tag" aria-hidden="true">
        <b>{AUDIT_PRICE}</b>
        <small>one-time audit</small>
      </div>
      <div className="art-chip pr-mail" aria-hidden="true">
        <span className="art-check">✉</span>
        <span>
          <b>In your inbox</b>
          <small>within 24 hours</small>
        </span>
      </div>
      <div className="pr-via" aria-hidden="true">
        <Via pose="wave" size={104} />
      </div>
      <Link href="/sample-audit" className="art-caption-link">
        See every page of a sample audit&nbsp;→
      </Link>
    </div>
  );
}
