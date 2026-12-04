import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const exported = (file) => readFileSync(new URL(`../out/${file}`, import.meta.url), "utf8");
const home = exported("index.html");
const archive = exported("blog.html");
const feed = exported("rss.xml");
assert.match(home, /Lava Chen/);
assert.match(home, /Recent Writing/);
for (const route of ["blog", "research", "projects", "cv", "about"]) {
  assert.ok(exported(`${route}.html`).includes("<main"), `Missing main for ${route}`);
}
assert.match(feed, /<rss version="2\.0">/);
for (const post of readdirSync(new URL("../content/blog/", import.meta.url))) {
  if (!/\.mdx?$/.test(post)) continue;
  const source = readFileSync(new URL(`../content/blog/${post}`, import.meta.url), "utf8");
  const slug = post.replace(/\.mdx?$/, "");
  const url = `/blog/${slug}`;
  const isDraft = /^draft:\s*true\s*$/m.test(source.split("---", 3)[1] ?? "");
  if (isDraft) {
    assert.ok(!archive.includes(`href="${url}"`) && !feed.includes(`${url}</link>`), `Draft leaked: ${slug}`);
  } else {
    assert.ok(archive.includes(`href="${url}"`), `Missing archive link: ${slug}`);
    assert.ok(feed.includes(`${url}</link>`), `Missing RSS item: ${slug}`);
    assert.ok(exported(`blog/${slug}.html`).includes("<article"), `Missing post: ${slug}`);
  }
}
console.log("Static export: home, navigation routes, published posts, and RSS verified.");
