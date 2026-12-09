import Link from "next/link";
import { notFound } from "next/navigation";
import { displayPostDate, getAllSlugs, getPostBySlug, renderPostMarkdown } from "@/lib/blog";

export function generateStaticParams() {
  const slugs = getAllSlugs();
  // Next's static exporter requires a parameter even when the archive is empty.
  // The reserved path returns notFound(), never an article or a feed item.
  return (slugs.length ? slugs : ["__empty"]).map((slug) => ({ slug }));
}

function linkedTranslation(post: NonNullable<ReturnType<typeof getPostBySlug>>) {
  const alternate = post.translation ? getPostBySlug(post.translation) : null;
  return alternate && !alternate.draft && alternate.translation === post.slug && alternate.language !== post.language
    ? alternate
    : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) return {};
  const alternate = linkedTranslation(post);
  const canonical = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical,
      ...(alternate ? { languages: { [post.language]: canonical, [alternate.language]: `/blog/${alternate.slug}` } } : {}),
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) notFound();

  const { html, headings } = await renderPostMarkdown(post.content);
  const zh = post.language.startsWith("zh");
  const alternate = linkedTranslation(post);
  const titleSplit = zh ? post.title.indexOf("：") : -1;
  const showToc = headings.length >= 3;
  const tocLabel = zh ? "本文目录" : "On this page";
  const outline = (
    <ol>
      {headings.map(({ id, label }) => (
        <li key={id}><a href={`#${encodeURIComponent(id)}`}>{label.replace(/^[一二三四五六七八九十]+、/, "")}</a></li>
      ))}
    </ol>
  );

  return (
    <article className="academic-page academic-article" lang={post.language}>
      <header className="reading-header">
        <Link className="academic-back" href="/blog">{zh ? "← 博客" : "← Blog"}</Link>
        <div className="reading-meta">
          <span>Lava Chen</span>
          <time dateTime={post.date}>{displayPostDate(post.date)}</time>
          {alternate && (
            <Link href={`/blog/${alternate.slug}`} hrefLang={alternate.language} lang={alternate.language}>
              {alternate.language.startsWith("zh") ? "中文原版" : "Read in English"}
            </Link>
          )}
          {post.xUrl && <a href={post.xUrl}>{zh ? "在 X 上讨论 ↗" : "Discuss on X ↗"}</a>}
        </div>
        <h1>
          {titleSplit > 0 ? (
            <>
              <span>{post.title.slice(0, titleSplit + 1)}</span>
              <span>{post.title.slice(titleSplit + 1)}</span>
            </>
          ) : post.title}
        </h1>
        {post.summary && <p className="reading-deck">{post.summary}</p>}
      </header>

      <div className="reading-layout">
        {showToc && (
          <>
            <aside className="reading-aside">
              <nav aria-label={tocLabel}>
                <p>{tocLabel}</p>
                {outline}
              </nav>
            </aside>
            <details className="reading-mobile-toc">
              <summary>{tocLabel}</summary>
              <nav aria-label={tocLabel}>{outline}</nav>
            </details>
          </>
        )}
        <div className="prose reading-body" dangerouslySetInnerHTML={{ __html: html }} />
      </div>

      <footer className="reading-footer">
        <Link href="/blog">{zh ? "← 返回博客" : "← All posts"}</Link>
        {post.tags.length > 0 && <span>{post.tags.join("  ·  ")}</span>}
      </footer>
    </article>
  );
}
