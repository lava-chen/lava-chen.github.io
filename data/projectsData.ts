import type { Project } from "@/types/server";

export type ProjectArea = "Agent systems" | "Hydrology software";

export const duyaProject = {
  type: "self",
  title: "Duya",
  area: "Agent systems",
  description: "A local-first microkernel and open harness for durable AI agents.",
  repo: "lava-chen/duya",
  imgSrc: "",
  builtWith: ["Rust", "TypeScript"],
  detailHref: "/projects/duya",
  website: "https://www.duya.dev/",
  postTag: "duya",
} satisfies Project & { area: ProjectArea; detailHref: string; website: string; postTag: string };

const projectsData: Array<Project & { area: ProjectArea; detailHref?: string }> = [duyaProject];

export default projectsData;
