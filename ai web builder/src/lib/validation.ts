import type { Project } from "./types";

export type ValidationIssue = {
  severity: "error" | "warning" | "info";
  path: string;
  message: string;
};

export function validateProject(project: Project): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!project.name.trim()) {
    issues.push({ severity: "error", path: "project", message: "Project name is empty." });
  }

  if (!project.files.length) {
    issues.push({ severity: "error", path: "files", message: "Project contains no files." });
  }

  const paths = new Set<string>();
  for (const file of project.files) {
    if (paths.has(file.path)) {
      issues.push({ severity: "error", path: file.path, message: "Duplicate file path." });
    }
    paths.add(file.path);

    if (!file.path.includes(".")) {
      issues.push({ severity: "warning", path: file.path, message: "File has no extension." });
    }
  }

  for (const route of project.routes) {
    if (!route.path.startsWith("/")) {
      issues.push({ severity: "error", path: route.path, message: "Route must start with /." });
    }
    if (!project.files.some((file) => file.id === route.fileId)) {
      issues.push({ severity: "error", path: route.path, message: "Route points to a missing file." });
    }
  }

  const page = project.files.find((file) => file.path === "app/page.tsx");
  if (!page) {
    issues.push({ severity: "warning", path: "app/page.tsx", message: "Home page is missing." });
  }

  return issues;
}
