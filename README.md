# Expressir Website

This is the source for [www.expressir.org](https://www.expressir.org), built with [Astro](https://astro.build) (the same stack as [lutaml.org](https://www.lutaml.org)).

## Development

```bash
npm ci          # Install dependencies
npm run dev     # Start development server
npm run build   # Build the site, Pagefind index and NewsML feed
npm run check:conformance
npm test        # Build and run the NewsML regression tests
```

Requires Node.js 22 or newer (CI uses Node 24).

The build-time packages (`marked`, `js-yaml`, `newsmlg2`, `pagefind` and the
rehype plugins) are `devDependencies`; `npm ci` installs them for the build.

## Adding Blog Posts

Create a dated Markdown file under `src/pages/blog/` named
`YYYY-MM-DD-slug.md` with `BlogPost.astro` frontmatter; the blog index and
NewsML feed pick it up automatically. Do not edit a separate index list.

## Brand assets

The logo sources live in `public/`:

- `expressir-logo_logo-full-{light,dark}.svg` — the wordmark with the icon
- `expressir-logo_logo-icon-{light,dark}.svg` — the icon alone
- `favicon.svg`, `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`
- `web-app-manifest-{192,512}x{192,512}.png`, `site.webmanifest`
- `og-image.png` — the 1200x630 social card

The mark is an expression tree of cubes: a teal root cube branching to four
tinted cubes (blue, coral, light teal, light blue) for the runtimes — the same
isometric wireframe language as the LutaML identity.

## Fonts

The site self-hosts its three typefaces in `public/fonts/` under the SIL Open
Font License (license texts alongside the files): Bricolage Grotesque
(display), Newsreader (reading text), and IBM Plex Mono (code and labels).

## Sub-sites

The Expressir guides live under `/guide/`. The Rust core and the runtimes have
their own repositories under [github.com/expressir](https://github.com/expressir).
