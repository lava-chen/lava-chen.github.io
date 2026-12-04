import type { Project } from "@/types/server";

export type ProjectArea = "Agent systems" | "Hydrology software";

const projectsData: Array<Project & { area: ProjectArea }> = [];

export default projectsData;
