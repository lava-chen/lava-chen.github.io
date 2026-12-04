import type { ReactNode } from "react";

export default function SectionContainer({ children }: { children: ReactNode }) {
  return <div className="academic-shell">{children}</div>;
}
