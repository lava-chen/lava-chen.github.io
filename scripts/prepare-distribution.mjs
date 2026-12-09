import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import matter from "gray-matter";

const origin = "https://lavachen.xyz";
const output = ".distribution";
const postPath = /^content\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\.mdx?$/;
const assetPath = /^\/blog\/[a-z0-9-]+\/[a-z0-9._-]+\.(?:png|jpe?g|webp)$/i;
const channels = {
  linkedin: "LinkedIn 短帖",
  x: "X 短帖",
  xiaohongshu: "小红书笔记",
  wechat: "微信公众号",
  juejin: "稀土掘金",
  devto: "DEV",
  medium: "Medium",
};

function selectPosts(slug, base) {
  if (slug) {
    const available = [".md", ".mdx"].map((ext) => "content/blog/" + slug + ext);
    const path = available.find((file) => postPath.test(file) && existsSync(file));
    if (!path) throw new Error("Unknown blog slug: " + slug);
    return [path];
  }
  if (!base || !/^[a-f0-9]{40}$/i.test(base) || /^0+$/.test(base)) return [];
  return execFileSync("git", ["diff", "--name-only", "--diff-filter=AM", "-z", base, "HEAD", "--", "content/blog"], { encoding: "utf8" })
    .split("\0").filter((file) => postPath.test(file) && existsSync(file));
}

function paragraphs(...parts) {
  return parts.filter((part) => typeof part === "string" && part.trim()).join("\n\n") + "\n";
}

function replaceLocalImages(body) {
  return body.replace(/(!\[[^\]\n]*\]\()(\/[^)\s]+)/g, "$1" + origin + "$2");
}

function makePack(file) {
  const slug = postPath.exec(file)[1];
  const { data, content } = matter(readFileSync(file, "utf8"));
  if (data.draft || data.distribution === false) return null;
  if (typeof data.title !== "string" || !data.title.trim()) throw new Error("Missing title: " + file);
  const config = typeof data.distribution === "object" && data.distribution ? data.distribution : {};
  const summary = typeof data.summary === "string" ? data.summary : "";
  const canonical = origin + "/blog/" + slug;
  const dir = join(output, slug);
  const save = (path, value) => writeFileSync(join(dir, path), value);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const images = new Set(
    [...content.matchAll(/!\[[^\]\n]*\]\((\/[^)\s]+)/g)].map((match) => match[1]).filter((path) => assetPath.test(path))
  );
  const assets = [];
  for (const path of images) {
    const source = join("public", path);
    if (!existsSync(source)) throw new Error("Missing illustration: " + source);
    mkdirSync(join(dir, "assets"), { recursive: true });
    const name = basename(path);
    const destination = "assets/" + (assets.length + 1) + "-" + name;
    copyFileSync(source, join(dir, destination));
    assets.push(destination);
  }

  const links = Object.fromEntries(Object.keys(channels).map((channel) => [
    channel, canonical + "?" + new URLSearchParams({ utm_source: channel, utm_medium: "social", utm_campaign: slug }),
  ]));
  const full = replaceLocalImages(content.trim());
  const draft = (channel, fallback) => typeof config[channel] === "string" && config[channel].trim() ? config[channel].trim() : fallback;
  save("linkedin.txt", paragraphs(draft("linkedin", paragraphs(data.title, summary).trim()), links.linkedin));
  save("x.txt", paragraphs(draft("x", data.title), links.x));
  save("x-article.md", paragraphs("# " + data.title, full, "[个人网站原文](" + links.x + ")"));
  save("xiaohongshu.txt", paragraphs(draft("xiaohongshu", paragraphs(data.title, summary).trim())));
  save("wechat.md", paragraphs("# " + data.title, full, "[原文](" + links.wechat + ")"));
  save("juejin.md", paragraphs("# " + data.title, full, "[个人网站原文](" + links.juejin + ")"));
  save("dev-draft.json", JSON.stringify({ article: { title: data.title, body_markdown: paragraphs(full, "[Original article](" + links.devto + ")"), canonical_url: canonical, published: false } }, null, 2) + "\n");
  const published = Object.fromEntries(Object.keys(channels).flatMap((channel) => {
    const value = channel === "x" && data.xUrl ? data.xUrl : config.published?.[channel];
    if (value === true || (typeof value === "string" && value.startsWith("https://"))) return [[channel, value]];
    return [];
  }));
  save("distribution.json", JSON.stringify({ title: data.title, slug, canonical, links, assets, published }, null, 2) + "\n");
  save("README.md", paragraphs(
    "# " + data.title,
    "网站原文：" + canonical,
    "这是待审核的分发包，未向任何平台发布。没有提供专属文案的渠道会沿用原文语言，不会自动翻译。已发布的渠道不必重复发。",
    "| 渠道 | 素材 | 发布链接 |",
    "| --- | --- | --- |\n" + [
      ["linkedin", "linkedin.txt"], ["x", "x.txt / x-article.md"], ["xiaohongshu", "xiaohongshu.txt"], ["wechat", "wechat.md"], ["juejin", "juejin.md"], ["devto", "dev-draft.json"], ["medium", "手动导入网站原文"],
    ].map(([channel, material]) => "| " + channels[channel] + " | " + material + " | " + (published[channel] === true ? "此前已发布" : published[channel] || "待回填") + " |").join("\n"),
    "原文图片在 assets/（如有）。小红书默认不附站外链接，请按账号可用的主页或站内入口发布。Medium 用无追踪参数的原始 URL 导入。"
  ).replace("| 渠道 | 素材 | 发布链接 |\n\n", "| 渠道 | 素材 | 发布链接 |\n"));
  return slug;
}

const args = process.argv.slice(2);
if (args.length !== 2 || !["--slug", "--base"].includes(args[0])) {
  throw new Error("Usage: node scripts/prepare-distribution.mjs --slug <post> | --base <sha>");
}
const packs = selectPosts(args[0] === "--slug" ? args[1] : "", args[0] === "--base" ? args[1] : "")
  .map(makePack).filter(Boolean);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, "has_packs=" + Boolean(packs.length) + "\n");
if (process.env.GITHUB_STEP_SUMMARY && packs.length) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, "### 待审核的博客分发包\n\n" + packs.map((slug) => "- " + slug).join("\n") + "\n\n下载本次运行的 blog-distribution 工件。没有自动发帖。\n");
}
console.log(packs.length ? "Prepared: " + packs.join(", ") : "No published blog posts to prepare.");
