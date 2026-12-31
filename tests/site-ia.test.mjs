import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { useCases } from "../src/data/use-cases.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAGES_DIR = join(ROOT, "src/pages");

const read = (relPath) => readFileSync(join(ROOT, relPath), "utf8");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const pageFiles = walk(PAGES_DIR).filter((file) => /\.(astro|md|ts)$/.test(file));

const routeOf = (file) => {
  const relPath = relative(PAGES_DIR, file).split(sep).join("/");
  if (relPath === "rss.xml.ts") return "/rss.xml";
  const noExt = relPath.replace(/\.(astro|md|ts)$/, "");
  if (noExt === "index") return "/";
  if (noExt.endsWith("/index")) return `/${noExt.slice(0, -"/index".length)}/`;
  if (noExt === "404") return "/404.html";
  return `/${noExt}/`;
};

const routes = new Map(pageFiles.map((file) => [routeOf(file), file]));

function publicFile(pathname) {
  const full = join(ROOT, "public", pathname.replace(/^\/+/, ""));
  return existsSync(full) && statSync(full).isFile();
}

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");

function anchorsOf(file) {
  const source = readFileSync(file, "utf8");
  const anchors = new Set();
  for (const match of source.matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|\{\s*"([^"]+)"\s*\})/g)) {
    anchors.add(match[1] ?? match[2] ?? match[3]);
  }
  for (const match of source.matchAll(/\bid:\s*"([^"]+)"/g)) {
    anchors.add(match[1]);
  }
  if (file.endsWith(".md")) {
    for (const match of source.matchAll(/^#{1,6}\s+(.+)$/gm)) {
      const heading = match[1]
        .replace(/`([^`]*)`/g, "$1")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/\s+#+\s*$/, "")
        .trim();
      anchors.add(slugify(heading));
    }
  }
  return anchors;
}

const SITE_ORIGIN = "https://www.expressir.org";
const GENERATED_PREFIXES = ["/news-data/", "/pagefind/"];

// Index-based removal (no regex tag surgery): drops every `<open ... close>`
// span, case-insensitively. Used only on the built/source HTML this suite
// reads, so plain layout content is always well-formed.
function stripBetween(source, open, close) {
  let text = source;
  for (;;) {
    const lower = text.toLowerCase();
    const start = lower.indexOf(open);
    if (start === -1) break;
    const end = lower.indexOf(close, start + open.length);
    if (end === -1) break;
    text = text.slice(0, start) + text.slice(end + close.length);
  }
  return text;
}

function stripNonMarkup(source, isMarkdown) {
  let text = stripBetween(source, "<!--", "-->");
  if (isMarkdown) {
    text = text.replace(/^```[\s\S]*?^```\s*$/gm, "");
  } else {
    text = stripBetween(text, "<script", "</script>");
    text = stripBetween(text, "<style", "</style>");
  }
  return text;
}

function linksOf(source, isMarkdown) {
  const text = stripNonMarkup(source, isMarkdown);
  const links = [];
  for (const match of text.matchAll(/\bhref\s*=\s*["']([^"']+)["']/g)) {
    links.push(match[1]);
  }
  for (const match of text.matchAll(/\bhref:\s*["']([^"']+)["']/g)) {
    links.push(match[1]);
  }
  if (isMarkdown) {
    for (const match of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      links.push(match[1]);
    }
  }
  return links;
}

function resolveLink(href, sourceRoute) {
  const raw = href.trim();
  if (!raw || raw.includes("${") || raw.includes("{")) return null;
  if (raw.startsWith("#")) return null;
  if (/^(?:mailto:|tel:|javascript:|data:|blob:|ftp:)/i.test(raw)) return null;
  let url;
  try {
    url = new URL(raw, `${SITE_ORIGIN}${sourceRoute}`);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol)) return null;
  if (url.origin !== SITE_ORIGIN && url.origin !== "https://expressir.org") return null;
  return { pathname: decodeURIComponent(url.pathname), hash: decodeURIComponent(url.hash.slice(1)) };
}

function findTarget(pathname) {
  if (GENERATED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return { generated: true };
  if (routes.has(pathname)) return { file: routes.get(pathname) };
  const withSlash = pathname.endsWith("/") ? pathname : `${pathname}/`;
  if (routes.has(withSlash)) return { file: routes.get(withSlash) };
  if (publicFile(pathname)) return { file: null };
  return null;
}

describe("Information architecture: navigation and footer", () => {
  it("renders the eight primary navigation links in order", () => {
    const header = read("src/components/SiteHeader.astro");
    const expected = [
      ["/", "Home"],
      ["/use-cases/", "Use cases"],
      ["/sdk/", "SDKs"],
      ["/standards/", "Standards"],
      ["/guide/", "Docs"],
      ["/playground/", "Playground"],
      ["/blog/", "Blog"],
      ["/about/", "About"],
    ];
    let lastIndex = -1;
    for (const [href, label] of expected) {
      const needle = `href: "${href}", label: "${label}"`;
      const index = header.indexOf(needle);
      assert.ok(index !== -1, `nav item ${label} (${href}) is missing`);
      assert.ok(index > lastIndex, `nav item ${label} is out of order`);
      lastIndex = index;
    }
    assert.doesNotMatch(header, /software-dropdown/);
    assert.doesNotMatch(header, /softwareNavItems/);
    assert.match(header, /id="menu-toggle"/);
  });

  it("groups the footer into the sitemap columns", () => {
    const base = read("src/layouts/Base.astro");
    const footerMatch = base.match(/<footer\b[\s\S]*?<\/footer>/);
    assert.ok(footerMatch, "footer element is missing");
    const footer = footerMatch[0];
    for (const title of [
      "Product &amp; SDKs",
      "Use cases",
      "Standards",
      "Developers &amp; docs",
      "Community",
    ]) {
      assert.ok(footer.includes(`<p class="footer-title">${title}</p>`), `footer group missing: ${title}`);
    }
    // Conformance-required footer elements.
    assert.match(footer, /https:\/\/www\.ribose\.com/);
    assert.match(footer, /creativecommons\.org/);
    assert.match(footer, /Copyright ©/);
    assert.match(footer, /github\.com\/expressir/);
  });

  it("links every use case from the footer and the use-case index", () => {
    const footer = read("src/layouts/Base.astro");
    for (const useCase of useCases) {
      assert.ok(
        footer.includes(`href="/use-cases/${useCase.slug}/"`),
        `footer is missing ${useCase.slug}`,
      );
    }
  });
});

describe("Information architecture: new routes and pages", () => {
  it("ships the new pages and all six use-case detail pages", () => {
    for (const route of [
      "/use-cases/",
      "/sdk/",
      "/why/",
      "/standards/",
      "/guide/",
      "/blog/2026-12-31-sota-2027-and-the-semantic-layer/",
    ]) {
      assert.ok(routes.has(route), `missing page for ${route}`);
    }
    assert.equal(useCases.length, 6);
    for (const useCase of useCases) {
      const route = `/use-cases/${useCase.slug}/`;
      assert.ok(routes.has(route), `missing use-case page for ${useCase.slug}`);
    }
  });

  it("gives every use-case page its frontmatter and a way forward", () => {
    for (const useCase of useCases) {
      const source = read(`src/pages/use-cases/${useCase.slug}.md`);
      assert.match(source, /^---[\s\S]*?layout: \.\.\/\.\.\/layouts\/UseCase\.astro/);
      assert.ok(source.includes(`title: "${useCase.title}"`), `${useCase.slug} title mismatch`);
      assert.match(source, /^description: ".+"$/m);
      assert.match(source, /^audience: ".+"$/m);
      assert.match(source, /## Who it's for/);
      assert.match(source, /## Proof and receipts/);
      assert.match(source, /\/sdk\//);
    }
  });

  it("updates the home page with the audience, trust, quickstart and explore blocks", () => {
    const home = read("src/pages/index.astro");
    assert.match(home, /from "\.\.\/data\/use-cases"/);
    assert.match(home, /class="trust-strip"/);
    assert.match(home, /class="usecase-grid"/);
    assert.match(home, /<Quickstart \/>/);
    assert.match(home, /class="explore-grid"/);
    for (const href of ["/sdk/", "/why/", "/standards/", "/use-cases/"]) {
      assert.ok(home.includes(`href: "${href}"`), `home explore link missing: ${href}`);
    }
    const quickstart = read("src/components/Quickstart.astro");
    for (const command of [
      "gem install expressir",
      "pip install expressir",
      "npm install @expressir/expressir",
      "cargo add expressir",
    ]) {
      assert.ok(quickstart.includes(command), `quickstart is missing: ${command}`);
    }
  });

  it("expands the docs hub and links the new pages from about", () => {
    const guide = read("src/pages/guide/index.md");
    for (const href of ["/sdk/", "/standards/", "/why/", "/use-cases/"]) {
      assert.ok(guide.includes(`(${href})`), `guide hub is missing ${href}`);
    }
    for (const surface of ["Ruby", "Rust", "Python", "TypeScript / wasm", "CLI", "LSP"]) {
      assert.ok(guide.includes(`<strong>${surface}</strong>`), `guide hub is missing ${surface}`);
    }
    const about = read("src/pages/about.md");
    for (const href of ["/use-cases/", "/why/", "/sdk/", "/standards/", "/guide/", "/playground/"]) {
      assert.ok(about.includes(`(${href})`), `about page is missing ${href}`);
    }
  });
});

describe("Information architecture: internal links", () => {
  it("resolves every internal link and anchor on the new and changed pages", () => {
    const scanFiles = [
      join(ROOT, "src/components/SiteHeader.astro"),
      join(ROOT, "src/components/Quickstart.astro"),
      join(ROOT, "src/layouts/Base.astro"),
      join(ROOT, "src/layouts/UseCase.astro"),
      ...pageFiles,
    ];

    const broken = [];
    let checked = 0;

    for (const file of scanFiles) {
      const isMarkdown = file.endsWith(".md");
      const source = readFileSync(file, "utf8");
      const sourceRoute = file.startsWith(PAGES_DIR) ? routeOf(file) : "/";
      for (const href of linksOf(source, isMarkdown)) {
        const target = resolveLink(href, sourceRoute);
        if (!target) continue;
        checked++;
        const found = findTarget(target.pathname);
        if (!found) {
          broken.push(`${relative(ROOT, file)} -> ${href}`);
          continue;
        }
        if (target.hash && found.file) {
          const anchors = anchorsOf(found.file);
          if (!anchors.has(target.hash)) {
            broken.push(`${relative(ROOT, file)} -> ${href} (missing anchor #${target.hash})`);
          }
        }
      }
    }

    assert.ok(checked > 100, `expected many internal links to scan, got ${checked}`);
    assert.deepEqual(broken, [], `broken internal links:\n${broken.join("\n")}`);
  });
});

describe("Information architecture: launch positioning post", () => {
  const POST = "src/pages/blog/2026-12-31-sota-2027-and-the-semantic-layer.md";

  it("exists with the blog frontmatter and a 700–1000 word body", () => {
    const source = read(POST);
    assert.match(source, /^---\nlayout: \.\.\/\.\.\/layouts\/BlogPost\.astro\n/);
    assert.match(source, /^title: ".+"$/m);
    assert.match(source, /^description: ".+"$/m);
    assert.match(source, /^authors:\n  - Ribose$/m);
    assert.match(source, /^date: 2026-12-31$/m);

    const body = source.split("---").slice(2).join("---");
    const plain = body.replace(/\]\([^)]*\)/g, "]");
    const words = plain.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 700 && words <= 1000, `post is ${words} words (expected 700–1000)`);
  });

  it("cites the 2027 context and marks roadmap items", () => {
    const source = read(POST);
    assert.match(source, /iso\.org\/standard\/38047\.html/);
    assert.match(source, /iso\.org\/standard\/63141\.html/);
    assert.match(source, /iso\.org\/standard\/40646\.html/);
    assert.match(source, /eur-lex\.europa\.eu\/eli\/reg\/2023\/1542\/oj/);
    assert.match(source, /eur-lex\.europa\.eu\/eli\/reg\/2024\/1781\/oj/);
    assert.match(source, /modelcontextprotocol\.io/);
    assert.match(source, /eengine-releases/);
    assert.match(source, /stepcode\/stepcode/);
    assert.match(source, /information-delivery-specification-ids/);
    assert.match(source, /MCP server — roadmap/);
    assert.match(source, /not a geometry kernel/);
  });
});
