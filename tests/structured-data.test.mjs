import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { load as yamlLoad } from "js-yaml";

import {
  blogPostingJsonLd,
  breadcrumbJsonLd,
  isoDateTime,
  SITE_ORIGIN,
} from "../src/lib/structured-data.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BLOG_DIR = join(ROOT, "src/pages/blog");
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

function frontmatterOf(file) {
  const source = readFileSync(file, "utf8");
  const match = /^---\n([\s\S]*?)\n---/.exec(source);
  assert.ok(match, `${file} has frontmatter`);
  return yamlLoad(match[1]);
}

const posts = readdirSync(BLOG_DIR)
  .filter((name) => name.endsWith(".md"))
  .sort()
  .map((name) => {
    const slug = name.replace(/\.md$/, "");
    const frontmatter = frontmatterOf(join(BLOG_DIR, name));
    return {
      slug,
      frontmatter,
      url: `${SITE_ORIGIN}/blog/${slug}/`,
    };
  });

describe("isoDateTime", () => {
  it("gives a bare date UTC midnight with an explicit offset", () => {
    assert.equal(isoDateTime("2027-01-01"), "2027-01-01T00:00:00+00:00");
  });

  it("adds seconds and a UTC offset to a zone-less timestamp", () => {
    assert.equal(isoDateTime("2027-01-01T09:30"), "2027-01-01T09:30:00+00:00");
  });

  it("keeps a non-UTC offset and normalises Z to +00:00", () => {
    assert.equal(isoDateTime("2027-01-01T09:30:00+08:00"), "2027-01-01T09:30:00+08:00");
    assert.equal(isoDateTime("2027-01-01T09:30:00Z"), "2027-01-01T09:30:00+00:00");
  });

  it("renders Date objects in UTC with an offset", () => {
    assert.equal(
      isoDateTime(new Date("2027-01-01T09:30:00Z")),
      "2027-01-01T09:30:00+00:00",
    );
  });

  it("returns undefined for missing or invalid values", () => {
    assert.equal(isoDateTime(undefined), undefined);
    assert.equal(isoDateTime("not-a-date"), undefined);
  });
});

describe("blogPostingJsonLd", () => {
  it("emits complete BlogPosting structured data for every blog post", () => {
    assert.ok(posts.length > 0);
    for (const { slug, frontmatter, url } of posts) {
      const node = blogPostingJsonLd({
        title: frontmatter.title,
        description: frontmatter.description,
        date: frontmatter.date,
        updated: "2027-01-02T00:05:00+00:00",
        authors: frontmatter.authors,
        url,
      });

      assert.equal(node["@context"], "https://schema.org", slug);
      assert.equal(node["@type"], "BlogPosting", slug);
      assert.equal(node.headline, frontmatter.title, slug);
      assert.equal(node.description, frontmatter.description, slug);
      assert.equal(node.url, url, slug);
      assert.deepEqual(node.mainEntityOfPage, { "@type": "WebPage", "@id": url }, slug);
      assert.match(node.datePublished, ISO_WITH_ZONE, slug);
      assert.match(node.dateModified, ISO_WITH_ZONE, slug);
      assert.equal(node.dateModified, "2027-01-02T00:05:00+00:00", slug);

      assert.ok(Array.isArray(node.author) && node.author.length > 0, slug);
      for (const author of node.author) {
        assert.ok(author.name, slug);
        assert.ok(author.url.startsWith("https://"), slug);
      }
      const ribose = node.author.find((author) => author.name === "Ribose");
      assert.ok(ribose, `${slug} credits Ribose`);
      assert.equal(ribose["@type"], "Organization", slug);
      assert.equal(ribose.url, "https://www.ribose.com", slug);

      assert.equal(node.publisher["@type"], "Organization", slug);
      assert.equal(node.publisher.name, "Expressir", slug);
      assert.equal(node.publisher.url, SITE_ORIGIN, slug);
      assert.match(node.publisher.logo.url, /^https:\/\/www\.expressir\.org\//, slug);

      assert.equal(node.image["@type"], "ImageObject", slug);
      assert.equal(node.image.url, `${SITE_ORIGIN}/og-image.png`, slug);
      assert.equal(node.image.width, 1200, slug);
      assert.equal(node.image.height, 630, slug);
    }
  });

  it("falls back to datePublished for dateModified when no update exists", () => {
    const node = blogPostingJsonLd({
      title: "Post",
      date: "2027-01-01",
      authors: ["Ribose"],
      url: `${SITE_ORIGIN}/blog/post/`,
    });
    assert.equal(node.datePublished, "2027-01-01T00:00:00+00:00");
    assert.equal(node.dateModified, node.datePublished);
  });

  it("returns undefined without a title or a parseable date", () => {
    assert.equal(
      blogPostingJsonLd({ title: "", date: "2027-01-01", url: `${SITE_ORIGIN}/blog/x/` }),
      undefined,
    );
    assert.equal(
      blogPostingJsonLd({ title: "Post", date: "", url: `${SITE_ORIGIN}/blog/x/` }),
      undefined,
    );
  });
});

describe("breadcrumbJsonLd", () => {
  it("links Home, Blog and the article in order", () => {
    const url = `${SITE_ORIGIN}/blog/2027-01-01-expressir-2-5-54-release-notes/`;
    const node = breadcrumbJsonLd("Expressir 2.5.54 release notes", url);
    assert.equal(node["@type"], "BreadcrumbList");
    assert.deepEqual(
      node.itemListElement.map((item) => [item.position, item.name, item.item]),
      [
        [1, "Home", `${SITE_ORIGIN}/`],
        [2, "Blog", `${SITE_ORIGIN}/blog/`],
        [3, "Expressir 2.5.54 release notes", url],
      ],
    );
    for (const item of node.itemListElement) {
      assert.equal(item["@type"], "ListItem");
    }
  });
});
