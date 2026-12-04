import { existsSync, readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import matter from "gray-matter";

const exported = (file) => readFileSync(new URL(`../out/${file}`, import.meta.url), "utf8");
const home = exported("index.html");
const archive = exported("blog.html");
const projectIndex = exported("projects.html");
const duya = exported("projects/duya.html");
assert.ok(projectIndex.includes('href="/projects/duya"'), "Missing Duya details link");
assert.match(duya, /Technical Writing/);
const feed = exported("rss.xml");
assert.match(home, /Lava Chen/);
assert.match(home, /Recent Writing/);
for (const route of ["blog", "research", "projects", "cv", "about"]) {
  assert.ok(exported(`${route}.html`).includes("<main"), `Missing main for ${route}`);
}
assert.match(feed, /<rss version="2\.0">/);
const contentDir = new URL("../content/blog/", import.meta.url);
const postFiles = existsSync(contentDir) ? readdirSync(contentDir) : [];
const publishedSlugs = [];
for (const post of postFiles) {
  if (!/\.mdx?$/.test(post)) continue;
  const source = readFileSync(new URL(`../content/blog/${post}`, import.meta.url), "utf8");
  const slug = post.replace(/\.mdx?$/, "");
  const url = `/blog/${slug}`;
  const isDraft = /^draft:\s*true\s*$/m.test(source.split("---", 3)[1] ?? "");
  if (isDraft) {
    assert.ok(!duya.includes(`href="${url}"`), `Draft leaked in Duya: ${slug}`);
    assert.ok(!archive.includes(`href="${url}"`) && !feed.includes(`${url}</link>`), `Draft leaked: ${slug}`);
  } else {
    publishedSlugs.push(slug);
    const { data } = matter(source);
    const isDuyaPost = Array.isArray(data.tags) && data.tags.includes("duya");
    assert.equal(duya.includes(`href="${url}"`), isDuyaPost, `Incorrect Duya listing: ${slug}`);
    assert.ok(archive.includes(`href="${url}"`), `Missing archive link: ${slug}`);
    assert.ok(feed.includes(`${url}</link>`), `Missing RSS item: ${slug}`);
    assert.ok(exported(`blog/${slug}.html`).includes("<article"), `Missing post: ${slug}`);
  }
}
const articleOutput = new URL("../out/blog/", import.meta.url);
const exportedSlugs = existsSync(articleOutput)
  ? readdirSync(articleOutput).filter((file) => file.endsWith(".html")).map((file) => file.slice(0, -5))
  : [];
const emptyIndex = exportedSlugs.indexOf("__empty");
if (emptyIndex !== -1 && publishedSlugs.length === 0) {
  const stub = exported("blog/__empty.html");
  assert.ok(stub.includes('content="noindex"') && !stub.includes("<article"), "Empty archive fallback exposed content");
  assert.ok(!home.includes('href="/blog/__empty"') && !archive.includes('href="/blog/__empty"'));
  exportedSlugs.splice(emptyIndex, 1);
}
assert.deepEqual(exportedSlugs.sort(), publishedSlugs.sort(), "Unexpected published article");
assert.equal((feed.match(/<item>/g) ?? []).length, publishedSlugs.length, "RSS published article count");
console.log("Static export: home, navigation routes, published posts, and RSS verified.");
