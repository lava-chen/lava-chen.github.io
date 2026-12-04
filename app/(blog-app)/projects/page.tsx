import Link from "next/link";
import projectsData, { type ProjectArea } from "@/data/projectsData";

export const metadata = { title: "Projects" };

const groups: ProjectArea[] = ["Agent systems", "Hydrology software"];

export default function ProjectsPage() {
  return (
    <div className="academic-page">
      <h1>Projects</h1>
      <p className="academic-lead">Selected software and experiments across agent systems and hydrology.</p>
      {projectsData.length === 0 && <p className="academic-lead">No projects listed yet.</p>}
      {groups.filter((area) => projectsData.some((project) => project.area === area)).map((heading, index) => (
        <section className="academic-section" aria-labelledby={`project-area-${index}`} key={heading}>
          <h2 id={`project-area-${index}`}>{heading}</h2>
          <ul className="academic-writing academic-projects">
            {projectsData.filter((project) => project.area === heading).map((project) => {
              const url = project.url || (typeof project.repo === "string" && project.repo
                ? `https://github.com/${project.repo}` : null);
              return (
                <li key={project.title}>
                  <article>
                    <h3>
                      {project.detailHref
                        ? <Link href={project.detailHref}>{project.title}</Link>
                        : url ? <a href={url}>{project.title}</a> : project.title}
                    </h3>
                    {project.description && <p>{project.description}</p>}
                  </article>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
