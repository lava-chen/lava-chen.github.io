import projectsData from "@/data/projectsData";

export const metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <div className="academic-page">
      <h1>Projects</h1>
      <p className="academic-lead">Open-source software and experiments across agent systems and hydrology.</p>
      <ul className="academic-writing academic-projects">
        {projectsData.map((project) => {
          const url = project.url || (typeof project.repo === "string" && project.repo
            ? `https://github.com/${project.repo}` : null);
          return (
            <li key={project.title}>
              <article>
                <h2>{url ? <a href={url}>{project.title}</a> : project.title}</h2>
                {project.description && <p>{project.description}</p>}
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
