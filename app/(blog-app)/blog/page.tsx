import Link from "next/link";
import { displayPostDate, getAllPosts, postSection } from "@/lib/blog";

export const metadata = { title: "Blog" };

export default function BlogPage() {
  const posts = getAllPosts();
  return (
    <div className="academic-page">
      <h1>Blog</h1>
      <p className="academic-lead">Notes on research, software, and what I’m learning.</p>
      {posts.length ? (
        <ol className="academic-writing academic-archive">
          {posts.map((post) => (
            <li key={post.slug}>
              <time dateTime={post.date}>{displayPostDate(post.date)}</time>
              <article>
                {postSection(post) && <span className="academic-label">{postSection(post)}</span>}
                <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
                {post.summary && <p>{post.summary}</p>}
              </article>
            </li>
          ))}
        </ol>
      ) : <p>No posts yet.</p>}
    </div>
  );
}
