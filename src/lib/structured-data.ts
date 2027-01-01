// Structured data (schema.org JSON-LD) helpers for the Expressir site.
//
// Article pages carry a BlogPosting node plus a BreadcrumbList, alongside
// the site-wide WebSite node emitted by Base.astro. Dates are normalised
// to ISO 8601 with an explicit time and UTC offset: Google News expects a
// date+time and Google Search recommends a timezone, while the post
// frontmatter carries date-only values.

export const SITE_ORIGIN = "https://www.expressir.org";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATETIME =
  /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/;

export type DateInput = string | Date | undefined | null;

function normaliseOffset(zone: string | undefined): string {
  if (!zone || zone === "Z" || zone === "z") return "+00:00";
  const match = /^([+-])(\d{2}):?(\d{2})$/.exec(zone);
  if (!match) return "+00:00";
  return `${match[1]}${match[2]}:${match[3]}`;
}

/**
 * Normalise a frontmatter date, git commit date or Date into an ISO 8601
 * timestamp carrying a time and a timezone offset.
 *
 * - `2027-01-01` -> `2027-01-01T00:00:00+00:00` (UTC midnight).
 * - `2027-01-01T09:30` (no zone) -> `2027-01-01T09:30:00+00:00`.
 * - `2027-01-01T09:30:00Z` -> `2027-01-01T09:30:00+00:00`.
 * - `2027-01-01T09:30:00+08:00` is preserved, seconds added if missing.
 * - a `Date` is rendered in UTC.
 */
export function isoDateTime(value: DateInput): string | undefined {
  if (value == null) return undefined;

  const raw = value instanceof Date ? "" : String(value).trim();
  if (raw) {
    const dateOnly = ISO_DATE.exec(raw);
    if (dateOnly) return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}T00:00:00+00:00`;

    const stamp = ISO_DATETIME.exec(raw);
    if (stamp) {
      const [, date, hour, minute, second = "00", zone] = stamp;
      return `${date}T${hour}:${minute}:${second}${normaliseOffset(zone)}`;
    }
  }

  const parsed = value instanceof Date ? value : new Date(raw);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return `${parsed.toISOString().slice(0, 19)}+00:00`;
}

const AUTHOR_URLS: Record<string, string> = {
  Ribose: "https://www.ribose.com",
};

export interface AuthorEntry {
  "@type": "Person" | "Organization";
  name: string;
  url: string;
}

export function authorEntries(authors: string[] | undefined): AuthorEntry[] {
  return (authors ?? [])
    .map((name) => (typeof name === "string" ? name.trim() : ""))
    .filter(Boolean)
    .map((name) => ({
      "@type": name === "Ribose" ? "Organization" : "Person",
      name,
      url: AUTHOR_URLS[name] ?? `${SITE_ORIGIN}/about/`,
    }));
}

export interface BlogPostingInput {
  title: string;
  description?: string;
  date: DateInput;
  updated?: DateInput;
  authors?: string[];
  url: string;
}

export function blogPostingJsonLd(input: BlogPostingInput): Record<string, unknown> | undefined {
  const datePublished = isoDateTime(input.date);
  if (!input.title || !datePublished) return undefined;
  const dateModified = isoDateTime(input.updated) ?? datePublished;
  const authors = authorEntries(input.authors);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    ...(input.description ? { description: input.description } : {}),
    url: input.url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": input.url,
    },
    datePublished,
    dateModified,
    ...(authors.length ? { author: authors } : {}),
    publisher: {
      "@type": "Organization",
      name: "Expressir",
      url: SITE_ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/expressir-logo_logo-icon-light.png`,
        width: 900,
        height: 900,
      },
    },
    image: {
      "@type": "ImageObject",
      url: `${SITE_ORIGIN}/og-image.png`,
      width: 1200,
      height: 630,
    },
    isPartOf: {
      "@type": "Blog",
      name: "Expressir Blog",
      url: `${SITE_ORIGIN}/blog/`,
    },
    inLanguage: "en",
  };
}

export function breadcrumbJsonLd(title: string, url: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${SITE_ORIGIN}/blog/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: url,
      },
    ],
  };
}
