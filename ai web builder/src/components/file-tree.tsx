"use client";

import { FileCode2, FileJson2, FileText, Folder, Plus, Trash2 } from "lucide-react";
import type { Project, ProjectFile } from "../lib/types";
import { IconButton } from "./ui";

function iconFor(file: ProjectFile) {
  if (file.kind === "json") return <FileJson2 size={14} />;
  if (file.kind === "md") return <FileText size={14} />;
  return <FileCode2 size={14} />;
}

export function FileTree({
  project,
  onSelect,
  onCreate,
  onDelete
}: {
  project: Project;
  onSelect: (file: ProjectFile) => void;
  onCreate: () => void;
  onDelete: (file: ProjectFile) => void;
}) {
  return (
    <div className="section">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="section-title" style={{ marginBottom: 0 }}>FILES</div>
        <IconButton label="New file" onClick={onCreate}><Plus size={14} /></IconButton>
      </div>
      <div style={{ marginTop: 7 }}>
        {project.files.map((file) => (
          <div key={file.id} style={{ display: "flex", alignItems: "center" }}>
            <button
              className={`file-row ${file.id === project.activeFileId ? "active" : ""}`}
              onClick={() => onSelect(file)}
            >
              <span className="file-icon">{iconFor(file)}</span>
              <span className="file-path">{file.path}</span>
            </button>
            {!file.path.startsWith("app/") && (
              <button
                className="btn icon"
                title="Delete file"
                aria-label={`Delete ${file.path}`}
                onClick={() => onDelete(file)}
                style={{ border: 0 }}
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
