import Link from "next/link";
import { notFound } from "next/navigation";
import { displayPostDate, getAllSlugs, getPostBySlug, markdownToHtml } from "@/lib/blog";

export function generateStaticParams() {
  const slugs = getAllSlugs();
  // Next's static exporter requires a parameter even when the archive is empty.
  // The reserved path returns notFound(), never an article or a feed item.
  return (slugs.length ? slugs : ["__empty"]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) return {};
  return {
    title: post.title,
    description: post.summary,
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

  const html = await markdownToHtml(post.content);

  return (
    <article className="academic-page academic-article">
      <header className="mb-8">
        <Link className="academic-back" href="/blog">← Blog</Link>
        <h1>
          {post.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500 dark:text-gray-400">
          <time dateTime={post.date}>{displayPostDate(post.date)}</time>
          {post.xUrl && (
            <a className="underline underline-offset-4 hover:text-primary-500" href={post.xUrl} lang="zh-CN">
              在 X 上讨论 ↗
            </a>
          )}
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium uppercase text-primary-500 dark:bg-gray-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      <div
        className="prose max-w-none prose-gray dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </article>
  );
}