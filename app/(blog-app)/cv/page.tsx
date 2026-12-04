import Link from "next/link";
import { siteMetadata } from "@/data/siteMetaData";

export const metadata = { title: "CV" };

export default function CvPage() {
  return (
    <div className="academic-page academic-prose">
      <p className="academic-kicker">Curriculum vitae</p>
      <h1>Lava Chen</h1>
      <p className="academic-lead">Undergraduate researcher · Hohai University</p>
      <h2>Education</h2>
      <p>Hydrology and Water Resources, Hohai University.</p>
      <h2>Research interests</h2>
      <p>Precipitation data fusion, hydrological forecasting, and machine learning for Earth science.</p>
      <h2>Open-source work</h2>
      <p><Link href="/projects">Selected projects</Link> · <a href={siteMetadata.github}>GitHub</a></p>
      <h2>Contact</h2>
      <p><a href={`mailto:${siteMetadata.email}`}>{siteMetadata.email}</a></p>
    </div>
  );
}
