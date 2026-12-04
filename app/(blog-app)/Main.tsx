import Link from "next/link";
import { siteMetadata } from "@/data/siteMetaData";
import { displayPostDate, getAllPosts, postSection } from "@/lib/blog";

export default function Home() {
  const posts = getAllPosts().slice(0, 5);

  return (
    <div className="academic-home">
      <section className="academic-intro" aria-labelledby="home-title">
        <p className="academic-kicker">Hohai University · Hydrology</p>
        <h1 id="home-title">Lava Chen</h1>
        <p className="academic-fields">Hydrology · Machine Learning · Agent Systems</p>
        <p className="academic-lead">
          I’m an undergraduate researcher at Hohai University. I study how machine
          learning can help us combine precipitation observations, and I build
          open-source tools for research and agent systems.
        </p>
        <ul className="academic-links" aria-label="Contact and updates">
          <li><a href={siteMetadata.github}>GitHub</a></li>
          <li><a href={`mailto:${siteMetadata.email}`}>Email</a></li>
          <li><Link href="/rss.xml">RSS</Link></li>
        </ul>
      </section>

      <section className="academic-section" aria-labelledby="writing-title">
        <div className="academic-section-heading">
          <h2 id="writing-title">Recent Writing</h2>
          <Link href="/blog">All posts <span aria-hidden="true">↗</span></Link>
        </div>
        {posts.length ? (
          <ol className="academic-writing">
            {posts.map((post) => (
              <li key={post.slug}>
                <time dateTime={post.date}>{displayPostDate(post.date)}</time>
                <div>
                  {postSection(post) && <span className="academic-label">{postSection(post)}</span>}
                  <h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3>
                </div>
              </li>
            ))}
          </ol>
        ) : <p>No posts yet.</p>}
      </section>

      <section className="academic-section academic-threads" aria-label="Current work">
        <div>
          <h2><Link href="/research">Research</Link></h2>
          <p>Precipitation data fusion, spatial validation, and machine learning for hydrology.</p>
        </div>
        <div>
          <h2><Link href="/projects">Projects</Link></h2>
          <p>Open-source work on local-first agents and tools for scientific computing.</p>
        </div>
      </section>
    </div>
  );
}
