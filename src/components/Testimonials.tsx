import { TESTIMONIALS, averageRating, type Testimonial } from "@/lib/testimonials";

/**
 * "What owners say": real reviews from customers (lib/testimonials.ts), on
 * the home and pricing pages. Renders nothing while there are none, so the
 * pages never show an empty or made-up section.
 */

const Star = ({ on }: { on: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M12 2.8l2.85 5.8 6.4.93-4.63 4.5 1.1 6.37L12 17.4l-5.72 3 1.1-6.37-4.63-4.5 6.4-.93z"
      fill={on ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="tm-stars" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} on={n <= rating} />
      ))}
    </span>
  );
}

const monthYear = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

function Card({ t }: { t: Testimonial }) {
  const who = [t.role, t.business].filter(Boolean).join(", ");
  return (
    <figure className="tm-card">
      <Stars rating={t.rating} />
      <blockquote className="tm-quote">
        <p>“{t.quote}”</p>
      </blockquote>
      <figcaption className="tm-who">
        <strong>{t.name}</strong>
        <span>
          {who}
          {t.city ? `, ${t.city}` : ""}
        </span>
        <span className="tm-meta">
          {t.bought === "done-for-you" ? "Done-for-you client" : "Audit customer"} · {monthYear(t.date)}
        </span>
        {t.free && <span className="tm-free">Got the audit free in return for an honest review.</span>}
      </figcaption>
    </figure>
  );
}

export default function Testimonials({ list = TESTIMONIALS }: { list?: Testimonial[] }) {
  if (!list.length) return null;
  const avg = averageRating(list);
  const newest = [...list].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="hm-band tm-band" aria-labelledby="tm-title">
      <div className="hm-wrap">
        <div className="hm-head">
          <h2 id="tm-title" className="hm-h2">
            What owners say
          </h2>
          <p className="hm-lede">
            {avg ? (
              <>
                <strong className="tm-avg">{avg} out of 5</strong> from {list.length} customer reviews, in their own words,
                newest first.
              </>
            ) : (
              "From customers, in their own words, newest first."
            )}
          </p>
        </div>
        <div className="tm-grid">
          {newest.map((t) => (
            <Card key={`${t.name}-${t.date}`} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
