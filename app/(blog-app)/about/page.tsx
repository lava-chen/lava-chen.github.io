import Link from "next/link";
import { siteMetadata } from "@/data/siteMetaData";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div className="academic-page academic-prose">
      <h1>About</h1>
      <p className="academic-lead">
        I’m Lava Chen (陈炫羽), an undergraduate researcher studying hydrology
        and water resources at Hohai University.
      </p>
      <p>
        I’m interested in precipitation forecasting, physics-informed methods,
        and making satellite and ground observations more useful together.
        Outside research I build tools for local-first agent systems.
      </p>
      <p>
        <Link href="/research">Research</Link> · <Link href="/cv">CV</Link> ·{" "}
        <a href={`mailto:${siteMetadata.email}`}>Email</a>
      </p>
    </div>
  );
}
