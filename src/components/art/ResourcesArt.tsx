import Via from "@/components/via/Via";

/**
 * Resources hero art: an open guide, the line that matters highlighted, and
 * Via reading along (called "our mascot" in its label). Pure CSS shapes — the "text" is ruled lines, so nothing
 * here pretends to be real copy.
 */
export default function ResourcesArt() {
  return (
    <div className="art art-resources" role="img" aria-label="Our mascot, a speech bubble with a highlighter, reading an open guide, with the line that matters highlighted.">
      <div className="art-glow" aria-hidden="true" />
      <div className="art-dots" aria-hidden="true" />

      <div className="rb-book" aria-hidden="true">
        <div className="rb-page rb-left">
          <span className="rb-kicker">How-to</span>
          <span className="rb-title" />
          <span className="rb-title rb-title-short" />
          <span className="rb-line" />
          <span className="rb-line" />
          <span className="rb-line rb-line-short" />
          <span className="rb-bars">
            <i style={{ height: "38%" }} />
            <i style={{ height: "52%" }} />
            <i style={{ height: "46%" }} />
            <i className="is-you" style={{ height: "88%" }} />
          </span>
          <span className="rb-line" />
          <span className="rb-line rb-line-short" />
        </div>
        <div className="rb-page rb-right">
          <span className="rb-line" />
          <span className="rb-line" />
          <span className="rb-line rb-mark" />
          <span className="rb-line rb-line-short" />
          <span className="rb-note">
            <b>Q</b>
            <span>
              <span className="rb-line" />
              <span className="rb-line rb-line-short" />
            </span>
          </span>
          <span className="rb-line" />
          <span className="rb-line" />
          <span className="rb-line rb-line-short" />
        </div>
        <span className="rb-spine" />
      </div>

      <div className="art-chip rb-chip-1" aria-hidden="true">
        <b>AEO vs SEO</b>
      </div>
      <div className="art-chip rb-chip-2" aria-hidden="true">
        <b>What is llms.txt?</b>
      </div>
      <div className="art-chip rb-chip-3" aria-hidden="true">
        <b>Glossary</b>
      </div>
      <div className="rb-via" aria-hidden="true">
        <Via pose="scan" size={104} />
      </div>
    </div>
  );
}
