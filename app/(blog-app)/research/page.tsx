import Link from "next/link";

export const metadata = { title: "Research" };

export default function ResearchPage() {
  return (
    <div className="academic-page academic-prose">
      <h1>Research</h1>
      <p className="academic-lead">
        I study how to make precipitation estimates more reliable by combining
        different kinds of observations.
      </p>
      <h2>Precipitation data fusion</h2>
      <p>
        My current work brings satellite retrievals, gridded estimates, and rain
        gauge observations together. I’m interested in when machine learning can
        correct biases without losing useful information from the original sources.
      </p>
      <h2>Spatial validation</h2>
      <p>
        I’m also interested in how to evaluate a model on places and time periods it
        has not seen, and how spatial dependence changes the way we interpret those results.
      </p>
      <p><Link href="/blog">Read my research and engineering notes</Link>.</p>
    </div>
  );
}
