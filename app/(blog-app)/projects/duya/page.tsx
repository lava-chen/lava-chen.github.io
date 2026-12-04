import Link from "next/link";
import { duyaProject } from "@/data/projectsData";
import { displayPostDate, getAllPosts } from "@/lib/blog";

export const metadata = {
  title: duyaProject.title,
  description: duyaProject.description,
};

const repository = `https://github.com/${duyaProject.repo}`;

export default function DuyaProjectPage() {
  const writing = getAllPosts().filter((post) => post.tags.includes(duyaProject.postTag));

  return (
    <div className="academic-page">
      <header>
        <Link className="academic-back" href="/projects">← Projects</Link>
        <h1>{duyaProject.title}</h1>
        <p className="academic-lead">{duyaProject.description}</p>
        <ul className="academic-links" aria-label="Duya resources">
          <li><a href={duyaProject.website}>Website</a></li>
          <li><a href={repository}>GitHub</a></li>
          <li><a href={`${repository}/blob/master/docs/architecture.md`}>Architecture docs</a></li>
        </ul>
      </header>

      <section className="academic-section academic-prose" aria-labelledby="duya-architecture">
        <h2 id="duya-architecture" className="!mt-0">Mechanism and policy</h2>
        <p>
          Duya separates reliable execution from agent behavior. The Rust kernel
          manages actor lifecycles, capabilities, and durable state. An agent’s
          harness decides how it uses models and tools, what context it keeps,
          and when it should stop.
        </p>
        <p>
          Desktop, terminal, and web clients are separate from that execution
          loop. They connect to the kernel, while agents can supply their own
          views and interaction patterns.
        </p>
      </section>

      <section className="academic-section" aria-labelledby="duya-writing">
        <div className="academic-section-heading">
          <h2 id="duya-writing">Technical Writing</h2>
          <Link href="/blog">All posts <span aria-hidden="true">↗</span></Link>
        </div>
        {writing.length > 0 ? (
          <ol className="academic-writing">
            {writing.map((post) => (
              <li key={post.slug}>
                <time dateTime={post.date}>{displayPostDate(post.date)}</time>
                <article>
                  <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                  {post.summary && <p>{post.summary}</p>}
                </article>
              </li>
            ))}
          </ol>
        ) : <p className="academic-lead">No technical posts yet.</p>}
      </section>
    </div>
  );
}
