import type { Project } from "@/types/server";

export type ProjectArea = "Agent systems" | "Hydrology software";

const projectsData: Array<Project & { area: ProjectArea }> = [
  {
    type: "self",
    title: "Duya",
    area: "Agent systems",
    description:
      "A local-first microkernel and open harness for durable AI agents, with execution kept separate from agent policy.",
    repo: "lava-chen/duya",
    builtWith: ["Rust", "TypeScript"],
    imgSrc: "",
    url: "",
  },
  {
    type: "self",
    title: "HydroArray",
    area: "Hydrology software",
    description:
      "Python hydrology algorithm library integrating common hydrological models (新安江模型, 坦克模型) and ML models (LSTM, Transformer) with standardized data interfaces.",
    repo: "lava-chen/HydroArray",
    builtWith: ["Python", "PyTorch", "NumPy"],
    imgSrc: "",
    url: "",
  },
  {
    type: "self",
    title: "pi-dag",
    area: "Agent systems",
    description:
      "Declarative DAG orchestration engine for multi-agent pipelines and hybrid AI+deterministic workflows, with YAML-defined agent/command nodes, structured output validation, feedback loops, and an interactive TUI browser.",
    repo: "lava-chen/pi-dag",
    builtWith: ["TypeScript", "YAML", "Bun", "Node.js"],
    imgSrc: "",
    url: "",
  },
  {
    type: "self",
    title: "FloodApp",
    area: "Hydrology software",
    description:
      "Real-time flood monitoring app integrating satellite precipitation and gauge data for operational flood warning.",
    repo: "lava-chen/FloodApp",
    builtWith: ["React", "Node.js", "MongoDB"],
    imgSrc: "",
    url: "",
  },
];

export default projectsData;
