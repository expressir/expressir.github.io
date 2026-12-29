import rss from "@astrojs/rss";
import type { APIContext } from "astro";

interface PostFrontmatter {
  title: string;
  date: string | Date;
  description?: string;
  draft?: boolean;
}

interface PostModule {
  frontmatter: PostFrontmatter;
}

// The blog index lists the same files; the feed mirrors that list.
const modules = import.meta.glob<PostModule>("./blog/*.md", { eager: true });

export async function GET(context: APIContext) {
  const posts = Object.entries(modules)
    .filter(([, mod]) => !mod.frontmatter.draft)
    .map(([file, mod]) => ({
      title: mod.frontmatter.title,
      description: mod.frontmatter.description,
      pubDate: new Date(mod.frontmatter.date),
      // glob key is `./blog/<date>-<slug>.md` → `/blog/<date>-<slug>/`.
      link: `/${file.replace(/^\.\//, "").replace(/\.md$/, "")}/`,
    }))
    .sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());

  return rss({
    title: "Expressir",
    description:
      "One EXPRESS engine, every language — EXPRESS (ISO 10303-11) and ISO 10303-21 from a single Rust core.",
    site: context.site ?? import.meta.env.SITE,
    items: posts,
  });
}
