import JSZip from "jszip";
import type { Project } from "./types";

export async function exportProject(project: Project) {
  const zip = new JSZip();

  for (const file of project.files) {
    zip.file(file.path, file.content);
  }

  if (project.assets.length) {
    const assets = zip.folder("public/assets");
    if (assets) {
      for (const asset of project.assets) {
        const comma = asset.dataUrl.indexOf(",");
        const encoded = comma >= 0 ? asset.dataUrl.slice(comma + 1) : asset.dataUrl;
        assets.file(asset.name, encoded, { base64: true });
      }
    }
  }

  zip.file("forge-project.json", JSON.stringify(project, null, 2));
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "forge-project"}.zip`;
  link.click();
  URL.revokeObjectURL(url);
}
