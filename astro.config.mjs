import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";

// The announcement post "Expressir moves to its own organization and website"
// was folded into the "Introducing Expressir" launch post. Its URL stays live
// as a redirect to the launch post instead of 404ing.
const postRedirects = {
  "/blog/2026-12-29-expressir-org-and-website": "/blog/2026-12-29-introducing-expressir/",
  // The New Year post was retitled and its slug changed. The old URL stays
  // live as a redirect to the current page instead of 404ing.
  "/blog/2026-12-31-sota-2027-and-the-semantic-layer":
    "/blog/2026-12-31-expressir-in-2027-the-semantic-layer-and-programme/",
};

export default defineConfig({
  integrations: [sitemap()],
  vite: { plugins: [tailwindcss()] },
  site: "https://www.expressir.org",
  // Collapse whitespace to a single space (pre-7 behavior) instead of
  // JSX-style removal, which glued text to adjacent inline elements.
  compressHTML: true,
  redirects: postRedirects,
  markdown: {
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    },
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "append",
          properties: {
            className: ["heading-anchor"],
            ariaLabel: "Permalink to this heading",
          },
          content: {
            type: "element",
            tagName: "span",
            properties: { ariaHidden: "true" },
            children: [{ type: "text", value: "#" }],
          },
        },
      ],
    ],
  },
});
