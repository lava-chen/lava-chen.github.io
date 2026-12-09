import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkRehype from "remark-rehype";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import GithubSlugger from "github-slugger";

const contentDir = path.join(process.cwd(), "content", "blog");

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  summary?: string;
  draft?: boolean;
}

export function postSection(post: BlogPost): string | undefined {
  if (post.tags.includes("duya")) return "Duya";
  if (post.tags.includes("hello") && post.tags.includes("blog")) return "Site notes";
  if (post.tags.includes("research")) return "Research";
  return undefined;
}

function postDate(value: unknown): string {
  if (value instanceof Date && Number.isFinite(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return typeof value === "string" ? value : "";
}

export function displayPostDate(date: string): string {
  const parsed = new Date(date);
  if (!date || !Number.isFinite(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en", {
    year: "numeric", month: "short", day: "2-digit", timeZone: "UTC",
  }).format(parsed);
}

function readPostFile(slug: string) {
  const mdPath = path.join(contentDir, `${slug}.md`);
  const mdxPath = path.join(contentDir, `${slug}.mdx`);
  const filePath = fs.existsSync(mdPath) ? mdPath : mdxPath;
  if (!fs.existsSync(filePath)) return null;
  return {
    source: fs.readFileSync(filePath, "utf-8"),
    filePath,
  };
}

/** 返回所有非草稿文章，按日期倒序。 */
export function getAllPosts(): BlogPost[]  {
  if (!fs.existsSync(contentDir)) return [];
  const files = fs.readdirSync(contentDir).filter((f) =>
    /\.mdx?$/.test(f)
  );
  const posts = files.map((file) => {
    const source = fs.readFileSync(path.join(contentDir, file), "utf-8");
    const { data } = matter(source);
    return {
      slug: file.replace(/\.mdx?$/, ""),
      title:
        typeof data.title === "string" ? data.title : file,
      date: postDate(data.date),
      tags: Array.isArray(data.tags) ? data.tags : [],
      summary:
        typeof data.summary === "string" ? data.summary : undefined,
      draft: Boolean(data.draft),
    };
  });
  return posts
    .filter((p) => !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getAllSlugs(): string[] {
  return getAllPosts().map((post) => post.slug);
}

/** 获取单篇文章的 frontmatter 与原始 Markdown 正文。 */
export function getPostBySlug(slug: string) {
  const result = readPostFile(slug);
  if (!result) return null;
  const { data, content } = matter(result.source);
  return {
    slug,
    title: typeof data.title === "string" ? data.title : slug,
    date: postDate(data.date),
    tags: Array.isArray(data.tags) ? data.tags : [],
    summary:
      typeof data.summary === "string" ? data.summary : undefined,
    draft: Boolean(data.draft),
    language: typeof data.language === "string" && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(data.language)
      ? data.language
      : "en",
    translation: typeof data.translation === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.translation)
      ? data.translation
      : undefined,
    xUrl: typeof data.xUrl === "string" && /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/.test(data.xUrl)
      ? data.xUrl
      : undefined,
    content,
  };
}

type HtmlNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HtmlNode[];
  value?: string;
};

function plainText(node: HtmlNode): string {
  if (node.type === "text") return node.value ?? "";
  if (node.tagName === "img") return String(node.properties?.alt ?? "");
  return node.children?.map(plainText).join("") ?? "";
}

/** Render trusted Markdown through the existing pipeline, without enabling raw HTML. */
export async function renderPostMarkdown(markdown: string) {
  const headings: { id: string; label: string }[] = [];
  const slugs = new GithubSlugger();
  const file = await remark()
    .use(remarkGfm)
    .use(remarkMath)
    .use(remarkRehype)
    .use(() => (tree: HtmlNode) => {
      tree.children = tree.children?.map((node, index, children) => {
        if (node.tagName === "h2" || node.tagName === "h3") {
          const label = plainText(node).trim();
          if (label) {
            const id = slugs.slug(label) || slugs.slug("section");
            node.properties = { ...node.properties, id };
            if (node.tagName === "h2") headings.push({ id, label });
          }
        }
        const image = node.tagName === "p" && node.children?.length === 1 ? node.children[0] : undefined;
        if (image?.tagName === "img") {
          const { title, ...properties } = image.properties ?? {};
          const isLead = !children.slice(0, index).some((sibling) => sibling.type === "element");
          image.properties = { ...properties, decoding: "async", loading: isLead ? "eager" : "lazy" };
          const caption: HtmlNode[] = typeof title === "string" && title.trim() ? [{
            type: "element", tagName: "figcaption", properties: {}, children: [{ type: "text", value: title }],
          }] : [];
          return { type: "element", tagName: "figure", properties: { className: [isLead ? "reading-cover" : "reading-figure"] }, children: [image, ...caption] };
        }
        if (node.tagName === "table") {
          return {
            type: "element", tagName: "div",
            properties: { className: ["reading-table"], role: "region", ariaLabel: "Table", tabIndex: 0 },
            children: [node],
          };
        }
        return node;
      });
    })
    .use(rehypeKatex)
    .use(rehypeStringify)
    .process(markdown);
  return { html: String(file), headings };
}
