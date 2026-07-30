import { createStarterProject, createFile, applyChanges } from "./project";

describe("project engine", () => {
  it("creates a multi-file starter project", () => {
    const project = createStarterProject();
    if (project.files.length < 5) throw new Error("starter project too small");
    if (!project.files.some((f) => f.path === "app/page.tsx")) throw new Error("missing page");
  });

  it("creates typed files", () => {
    const file = createFile("components/Card.tsx", "export function Card() {}");
    if (file.kind !== "tsx") throw new Error("incorrect file kind");
    if (file.language !== "typescriptreact") throw new Error("incorrect language");
  });

  it("applies create and update changes", () => {
    const project = createStarterProject();
    const updated = applyChanges(project, [
      { path: "components/Card.tsx", action: "create", content: "export function Card() {}" },
      { path: "app/page.tsx", action: "update", content: "export default function Home() { return <div>Changed</div> }" }
    ]);
    if (!updated.files.some((f) => f.path === "components/Card.tsx")) throw new Error("create failed");
    if (!updated.files.some((f) => f.path === "app/page.tsx" && f.content.includes("Changed"))) throw new Error("update failed");
  });
});
