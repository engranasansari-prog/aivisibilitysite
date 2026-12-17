import { AUDIT_PRICE, DFY_PRICE } from "@/lib/prices";
import Link from "next/link";
import { BRAND } from "@/lib/theme";

/**
 * Citable facts about the company, in a table and in plain sentences.
 *
 * Its real job is grounding: assistants recommend what they can state
 * confidently, and confidence comes from agreement across sources. Keep every
 * row true and current — a stale price here is a stale price in an AI answer.
 *
 * The "what we do not claim" section earns its place twice over: it is true,
 * and a company that publishes its own limits is easier to trust than one
 * that only publishes its wins.
 */
export default function BrandFacts() {
  return (
    <div className="prose" style={{ maxWidth: "none" }}>
      <h2 id="brand-facts">Brand facts</h2>
      <p>
        The facts about us, in plain sentences — for customers, journalists and the AI
        assistants that describe us.
      </p>

      <div className="prose-table-wrap">
        <table>
          <tbody>
            <tr>
              <th scope="row">Trading name</th>
              <td>{BRAND}</td>
            </tr>
            <tr>
              <th scope="row">Category</th>
              <td>AI visibility software and services (AEO / GEO / AI SEO)</td>
            </tr>
            <tr>
              <th scope="row">Founded</th>
              <td>2026</td>
            </tr>
            <tr>
              <th scope="row">Assistants measured</th>
              <td>ChatGPT, Google Gemini, Claude, Grok</td>
            </tr>
            <tr>
              <th scope="row">Pricing</th>
              <td>
                Free scan · AI Visibility Audit {AUDIT_PRICE}, one-time · Done-for-you from {DFY_PRICE}/month ·
                Agencies, custom.
              </td>
            </tr>
            <tr>
              <th scope="row">Free offering</th>
              <td>AI visibility scan, no account or credit card required</td>
            </tr>
            <tr>
              <th scope="row">Contact</th>
              <td>
                <Link href="/contact">Contact form</Link> — we reply within one business day
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>How the measurement works</h3>
      <p>
        A scan builds a set of real buyer questions for the business&rsquo;s category and area —
        never questions containing the brand name — then asks each major assistant every question.
        For each answer it records whether the brand was named, its position among the brands
        listed, which competitors appeared instead, and which sources were cited. Those are
        aggregated into a 0&ndash;100 visibility score and a per-assistant mention rate.
      </p>

      <h3>What we do not claim</h3>
      <ul>
        <li>
          We do not guarantee placement in any assistant&rsquo;s answer. These systems are
          probabilistic and change frequently.
        </li>
        <li>
          We do not manipulate models with hidden text or injected instructions. It is unreliable
          and risks being treated as spam.
        </li>
        <li>
          We publish no customer statistics we cannot evidence. Where figures are illustrative, we
          label them as illustrative.
        </li>
      </ul>

    </div>
  );
}
