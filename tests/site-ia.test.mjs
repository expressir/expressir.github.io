import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { useCases } from "../src/data/use-cases.ts";
import { projects } from "../src/data/projects.ts";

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
  it("renders the nine primary navigation links in order", () => {
    const header = read("src/components/SiteHeader.astro");
    const expected = [
      ["/", "Home"],
      ["/use-cases/", "Use cases"],
      ["/sdk/", "SDKs"],
      ["/standards/", "Standards"],
      ["/guide/", "Docs"],
      ["/playground/", "Playground"],
      ["/validate/", "Validate"],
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
      "/blog/2026-12-31-expressir-in-2027-the-semantic-layer-and-programme/",
    ]) {
      assert.ok(routes.has(route), `missing page for ${route}`);
    }
    assert.equal(useCases.length, 6);
    for (const useCase of useCases) {
      const route = `/use-cases/${useCase.slug}/`;
      assert.ok(routes.has(route), `missing use-case page for ${useCase.slug}`);
    }
  });

  it("ships the 2.5.54 release notes post", () => {
    const route = "/blog/2027-01-01-expressir-2-5-54-release-notes/";
    assert.ok(routes.has(route), `missing release notes page for ${route}`);
    const source = read("src/pages/blog/2027-01-01-expressir-2-5-54-release-notes.md");
    assert.match(source, /^layout: \.\.\/\.\.\/layouts\/BlogPost\.astro$/m);
    assert.match(source, /^title: "Expressir 2\.5\.54 release notes"$/m);
    assert.match(source, /^date: 2027-01-01$/m);
    assert.match(source, /export-expressg/);
    assert.match(source, /expressir\/expressir@v2\.5\.54/);
  });

  it("ships the 2.5.55 release notes post", () => {
    const route = "/blog/2027-01-01-expressir-2-5-55-release-notes/";
    assert.ok(routes.has(route), `missing release notes page for ${route}`);
    const source = read("src/pages/blog/2027-01-01-expressir-2-5-55-release-notes.md");
    assert.match(source, /^layout: \.\.\/\.\.\/layouts\/BlogPost\.astro$/m);
    assert.match(source, /^title: "Expressir 2\.5\.55 release notes"$/m);
    assert.match(source, /^date: 2027-01-01$/m);
    assert.match(source, /expressir-rs v2\.5\.38/);
    assert.match(source, /expressir\/expressir@v2\.5\.55/);
  });

  it("ships the 2.5.56 release notes post", () => {
    const route = "/blog/2027-01-02-expressir-2-5-56-release-notes/";
    assert.ok(routes.has(route), `missing release notes page for ${route}`);
    const source = read("src/pages/blog/2027-01-02-expressir-2-5-56-release-notes.md");
    assert.match(source, /^layout: \.\.\/\.\.\/layouts\/BlogPost\.astro$/m);
    assert.match(source, /^title: "Expressir 2\.5\.56 release notes"$/m);
    assert.match(source, /^date: 2027-01-02$/m);
    assert.match(source, /lutaml 0\.12\.85/);
    assert.match(source, /expressir\/expressir@v2\.5\.56/);
  });

  it("ships the 2.5.57 release notes post", () => {
    const route = "/blog/2027-01-02-expressir-2-5-57-release-notes/";
    assert.ok(routes.has(route), `missing release notes page for ${route}`);
    const source = read("src/pages/blog/2027-01-02-expressir-2-5-57-release-notes.md");
    assert.match(source, /^layout: \.\.\/\.\.\/layouts\/BlogPost\.astro$/m);
    assert.match(source, /^title: "Expressir 2\.5\.57 release notes"$/m);
    assert.match(source, /^date: 2027-01-02$/m);
    assert.match(source, /EXPRESS-G/);
    assert.match(source, /expressir-rs v2\.5\.39/);
    assert.match(source, /expressir\/expressir@v2\.5\.57/);
  });

  it("ships the 2.5.58 release notes post", () => {
    const route = "/blog/2027-01-02-expressir-2-5-58-release-notes/";
    assert.ok(routes.has(route), `missing release notes page for ${route}`);
    const source = read("src/pages/blog/2027-01-02-expressir-2-5-58-release-notes.md");
    assert.match(source, /^layout: \.\.\/\.\.\/layouts\/BlogPost\.astro$/m);
    assert.match(source, /^title: "Expressir 2\.5\.58 release notes"$/m);
    assert.match(source, /^date: 2027-01-02$/m);
    assert.match(source, /lutaml 0\.12\.87/);
    assert.match(source, /expressir\/expressir@v2\.5\.58/);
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

describe("Information architecture: 2027 New Year post", () => {
  const POST = "src/pages/blog/2026-12-31-expressir-in-2027-the-semantic-layer-and-programme.md";

  it("exists with the blog frontmatter and a 1200–2500 word body", () => {
    const source = read(POST);
    assert.match(source, /^---\nlayout: \.\.\/\.\.\/layouts\/BlogPost\.astro\n/);
    assert.match(source, /^title: ".+"$/m);
    assert.match(source, /^description: ".+"$/m);
    assert.match(source, /^authors:\n  - Ribose$/m);
    assert.match(source, /^date: 2026-12-31$/m);

    const body = source.split("---").slice(2).join("---");
    const plain = body.replace(/\]\([^)]*\)/g, "]");
    const words = plain.split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 1200 && words <= 2500, `post is ${words} words (expected 1200–2500)`);
  });

  it("cites the 2027 context and names the programme items", () => {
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
    assert.match(source, /Hosted and CI validation/);
    assert.match(source, /DPP and ESPR profile/);
    assert.match(source, /expressir\/expressir#968/);
    assert.match(source, /not a geometry kernel/);
  });

  it("records the turn-of-year shipped surfaces in the 2026 review", () => {
    const source = read(POST);
    assert.match(source, /^## The 2027 programme$/m);
    assert.match(source, /^## Boundaries$/m);
    assert.match(source, /^## Thank you$/m);
    assert.match(source, /expressir mcp/);
    assert.match(source, /21 deterministic, schema-grounded tools/);
    assert.match(source, /SARIF 2\.1\.0/);
    assert.match(source, /validation receipts/);
    assert.match(source, /expressir 2\.5\.50/);
    assert.match(source, /expressir-rs v2\.5\.36/);
    assert.ok(
      source.indexOf("## The 2027 programme") > source.indexOf("## The year 2026"),
      "the 2027 programme should follow the 2026 review",
    );
  });

  it("keeps the retired positioning term out of the post and site copy", () => {
    const post = read(POST);
    assert.doesNotMatch(post, /\bsota\b/i);
    for (const file of walk(join(ROOT, "src")).filter((f) => /\.(astro|md|ts)$/.test(f))) {
      const text = readFileSync(file, "utf8");
      assert.doesNotMatch(
        text,
        /\bsota\b/i,
        `${relative(ROOT, file)} still carries the retired positioning term`,
      );
    }
  });
});

describe("Information architecture: shipped feature copy", () => {
  it("lists the current release versions for every premier project", () => {
    const versions = Object.fromEntries(projects.map((project) => [project.name, project.version]));
    assert.equal(versions["expressir"], "2.5.58");
    assert.equal(versions["expressir-rs"], "v2.5.39");
    assert.equal(versions["expressir-ts"], "2.5.24");
    assert.equal(versions["expressir-py"], "2.5.26");
  });

  it("presents the MCP server as shipped, with setup and the 21 tools", () => {
    const sdk = read("src/pages/sdk.astro");
    assert.match(sdk, /id="mcp"/);
    assert.match(sdk, /Ruby gem · stdio · 21 tools/);
    assert.match(sdk, /gem install expressir\\nexpressir mcp/);
    assert.doesNotMatch(sdk, /is on the roadmap and is not shipped yet/);
    assert.match(sdk, /lsp_rename_edits/);

    const ai = read("src/pages/use-cases/ai-and-mcp-agents.md");
    assert.match(ai, /expressir mcp/);
    assert.match(ai, /"command": "expressir"/);
    assert.match(ai, /"args": \["mcp"\]/);
    assert.match(ai, /21 deterministic, schema-grounded/);
    assert.doesNotMatch(ai, /MCP server is \*\*not shipped\*\*/);
    assert.doesNotMatch(ai, /MCP server on the roadmap/);
    assert.doesNotMatch(ai, /<strong>MCP server<\/strong>/);
  });

  it("documents SARIF, the GitHub Action and validation receipts", () => {
    const sdk = read("src/pages/sdk.astro");
    assert.match(sdk, /id="ci"/);
    assert.match(sdk, /expressir validate check --format sarif/);
    assert.match(sdk, /expressir\/expressir@v2\.5\.58/);
    assert.match(sdk, /id="receipts"/);
    assert.match(sdk, /expressir receipt --no-timestamp/);
    assert.match(sdk, /expressir verify-receipt --verify-signature/);
    assert.match(sdk, /id="distribution"/);
    assert.match(sdk, /include\/expressir\.h/);
    assert.match(sdk, /Dockerfile/);
    assert.match(sdk, /packaging\/homebrew\/expressir\.rb/);

    const ci = read("src/pages/use-cases/schema-ci-and-governance.md");
    assert.match(ci, /--format sarif/);
    assert.match(ci, /uses: expressir\/expressir@v2\.5\.58/);
    assert.match(ci, /expressir receipt --no-timestamp/);
    assert.match(ci, /verify-receipt --verify-signature/);

    const standards = read("src/pages/standards.astro");
    assert.match(standards, /id="ci"/);
    assert.match(standards, /SARIF 2\.1\.0/);
    assert.match(standards, /expressir receipt/);
    assert.match(standards, /expressir mcp/);
  });

  it("documents EXPRESS-G Annex D support on the SDK page", () => {
    const sdk = read("src/pages/sdk.astro");
    assert.match(sdk, /id="express-g"/);
    assert.match(sdk, /EXPRESS-G diagrams/);
    assert.match(sdk, /Annex D · DIM 0\.2 · etassia SVG/);
    assert.match(sdk, /export-expressg schema\.exp --format svg/);
    assert.match(sdk, /export-expressg schema\.exp --all-pages/);
    assert.match(sdk, /export-expressg-svg schema\.exp/);
    assert.match(sdk, /expressg_dim/);
    assert.match(sdk, /EXPRESS-G Annex D DIM 0\.2 \(entity, schema, pages and remark plan\)/);
    assert.match(sdk, /EXPRESS-G SVG \(etassia DIM 0\.2 renderer\)/);
    assert.match(sdk, /Expressir::Interop::Expressg/);
    assert.match(sdk, /EXPRESSIR_ETASSIA_BIN/);
    assert.match(sdk, /\/blog\/2027-01-02-expressir-2-5-58-release-notes\//);
    assert.match(sdk, /docs\/_guides\/interop\/express-g-svg\.adoc/);
  });

  it("leaves no MCP roadmap items or stale 'not shipped' claims on the site", () => {
    for (const useCase of useCases) {
      const source = read(`src/pages/use-cases/${useCase.slug}.md`);
      assert.doesNotMatch(
        source,
        /<strong>MCP server<\/strong>/,
        `${useCase.slug} still lists the MCP server on its roadmap`,
      );
    }
    const standards = read("src/pages/standards.astro");
    assert.doesNotMatch(standards, /title: "MCP server",/);
    const ai = read("src/pages/use-cases/ai-and-mcp-agents.md");
    assert.doesNotMatch(ai, /not shipped/i);
    const dpp = read("src/pages/use-cases/digital-product-passport.md");
    assert.doesNotMatch(dpp, /None of these roadmap items is shipped/);
    const dev = read("src/pages/use-cases/developer-tools-and-lsp.md");
    assert.doesNotMatch(dev, /<strong>MCP server<\/strong>/);
    assert.match(dev, /formatWithOptions/);
    assert.match(dev, /IncrementalSession/);
    assert.match(dev, /include\/expressir\.h/);
  });
});
