"use client";

import { useEffect, useMemo, useState } from "react";
import { Code2, Eye, FilePlus2, FolderPlus, GitBranch, History, Settings as SettingsIcon, Sparkles, Trash2, Wand2 } from "lucide-react";
import { useStudio } from "./studio-context";
import { FileTree } from "./file-tree";
import { Preview } from "./preview";
import { Inspector } from "./inspector";
import { AgentPanel } from "./agent-panel";
import { Questions } from "./questions";
import { Settings } from "./settings";
import { IconButton } from "./ui";
import type { ProjectFile, SelectionContext } from "../lib/types";
import { createFile, deleteFile, updateFile } from "../lib/project";

type CenterMode = "code" | "preview";

export function Studio() {
  const { project, setProject, provider, setProvider, messages, setMessages, resetProject } = useStudio();
  const [centerMode, setCenterMode] = useState<CenterMode>("preview");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [selection, setSelection] = useState<SelectionContext | null>(null);
  const [targetedRequest, setTargetedRequest] = useState("");
  const [toast, setToast] = useState("");
  const [history, setHistory] = useState<Project[]>([]);

  const activeFile = useMemo(
    () => project.files.find((file) => file.id === project.activeFileId) ?? project.files[0],
    [project]
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast(message);
  }

  function selectFile(file: ProjectFile) {
    setProject((old) => ({ ...old, activeFileId: file.id }));
    setCenterMode("code");
  }

  function editFile(content: string) {
    if (!activeFile) return;
    setHistory((old) => [...old.slice(-19), project]);
    setProject((old) => updateFile(old, activeFile.id, content));
  }

  function newFile() {
    const path = window.prompt("File path", "components/NewComponent.tsx");
    if (!path) return;
    if (project.files.some((file) => file.path === path)) {
      notify("That file already exists.");
      return;
    }
    const file = createFile(path, "// New Forge file\n");
    setProject((old) => ({ ...old, files: [...old.files, file], activeFileId: file.id, updatedAt: Date.now() }));
    setCenterMode("code");
  }

  function removeFile(file: ProjectFile) {
    if (!window.confirm(`Delete ${file.path}?`)) return;
    setHistory((old) => [...old.slice(-19), project]);
    setProject((old) => ({
      ...old,
      files: old.files.filter((item) => item.id !== file.id),
      activeFileId: old.activeFileId === file.id ? (old.files.find((item) => item.id !== file.id)?.id ?? "") : old.activeFileId,
      updatedAt: Date.now()
    }));
    notify(`Deleted ${file.path}`);
  }

  function addPage() {
    const path = window.prompt("Route", "/about");
    if (!path) return;
    const normalized = path.startsWith("/") ? path : `/${path}`;
    if (project.routes.some((route) => route.path === normalized)) {
      notify("Route already exists.");
      return;
    }
    const safe = normalized.replace(/[^a-zA-Z0-9/_-]/g, "").replace(/^\//, "") || "home";
    const file = createFile(`app/${safe}/page.tsx`, `export default function Page() {\n  return <main><h1>${safe}</h1></main>;\n}\n`);
    setProject((old) => ({
      ...old,
      files: [...old.files, file],
      routes: [...old.routes, { id: crypto.randomUUID(), path: normalized, title: safe, fileId: file.id }],
      activeFileId: file.id,
      updatedAt: Date.now()
    }));
    notify(`Created ${normalized}`);
  }

  function undo() {
    const previous = history.at(-1);
    if (!previous) return notify("Nothing to undo.");
    setHistory((old) => old.slice(0, -1));
    setProject(previous);
    notify("Undid last change.");
  }

  function newProject() {
    if (!window.confirm("Start a fresh project?")) return;
    resetProject();
    setHistory([]);
    setSelection(null);
    notify("New project created.");
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">F</div>
          <span className="brand-name">Forge Studio</span>
          <span className="badge">BYOK</span>
        </div>
        <input
          className="project-name"
          style={{ maxWidth: 260, border: "1px solid transparent", padding: "7px 9px", borderRadius: 7 }}
          value={project.name}
          onChange={(e) => setProject((old) => ({ ...old, name: e.target.value, updatedAt: Date.now() }))}
          aria-label="Project name"
        />
        <div className="top-actions">
          <button className="btn" onClick={undo}><History size={13} />Undo</button>
          <button className="btn" onClick={() => setQuestionsOpen(true)}><Wand2 size={13} />Questions</button>
          <button className="btn" onClick={newProject}><FolderPlus size={13} />New</button>
          <button className="btn" onClick={() => setSettingsOpen(true)}><SettingsIcon size={13} />Settings</button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="section">
            <div className="section-title">PROJECT</div>
            <div className="kv"><span>Files</span><strong>{project.files.length}</strong></div>
            <div className="kv"><span>Routes</span><strong>{project.routes.length}</strong></div>
            <div className="kv"><span>Assets</span><strong>{project.assets.length}</strong></div>
          </div>

          <div className="section">
            <div className="section-title">ROUTES</div>
            {project.routes.map((route) => (
              <button
                key={route.id}
                className={`route-row ${route.fileId === project.activeFileId ? "active" : ""}`}
                onClick={() => {
                  setProject((old) => ({ ...old, activeFileId: route.fileId }));
                  setCenterMode("code");
                }}
              >
                <span style={{ color: "var(--muted)" }}>↳</span>
                <span className="file-path">{route.path}</span>
              </button>
            ))}
            <button className="btn" style={{ width: "100%", marginTop: 5 }} onClick={addPage}><FilePlus2 size={13} />New route</button>
          </div>

          <FileTree project={project} onSelect={selectFile} onCreate={newFile} onDelete={removeFile} />

          <div className="section">
            <div className="section-title">AI FEATURES</div>
            {["Multi-file generation", "Targeted element edits", "Plan / Build / Fix", "Responsive preview", "OpenAI-compatible BYOK"].map((item) => (
              <div key={item} style={{ padding: "5px 0", color: "var(--muted)", fontSize: 11 }}>
                ✓ {item}
              </div>
            ))}
          </div>
        </aside>

        <section className="center">
          <div className="toolbar">
            <div className="tabs">
              <button className={`tab ${centerMode === "preview" ? "active" : ""}`} onClick={() => setCenterMode("preview")}><Eye size={13} style={{ verticalAlign: "middle" }} /> Preview</button>
              <button className={`tab ${centerMode === "code" ? "active" : ""}`} onClick={() => setCenterMode("code")}><Code2 size={13} style={{ verticalAlign: "middle" }} /> Code</button>
            </div>
            <span style={{ marginLeft: 8, color: "var(--muted)", fontSize: 10 }}>{activeFile?.path}</span>
            <span style={{ marginLeft: "auto", color: "var(--muted)", fontSize: 10 }}>{provider.model ? `Connected · ${provider.model}` : "No AI model configured"}</span>
          </div>

          <div style={{ flex: 1, minHeight: 0 }}>
            {centerMode === "preview" ? (
              <Preview project={project} onSelect={setSelection} />
            ) : (
              <div className="editor-wrap">
                <textarea
                  className="editor"
                  value={activeFile?.content ?? ""}
                  onChange={(e) => editFile(e.target.value)}
                  spellCheck={false}
                  aria-label={`Editing ${activeFile?.path ?? "file"}`}
                />
              </div>
            )}
          </div>
        </section>

        <aside className="agent-panel">
          <Inspector selection={selection} onTarget={(instruction) => {
            const suffix = selection ? `\n\nSelected element:\n${JSON.stringify(selection, null, 2)}` : "";
            setTargetedRequest(instruction + suffix);
            notify("Targeted request sent to Agent.");
          }} />
          <AgentPanel
            project={project}
            provider={provider}
            selection={selection}
            messages={messages}
            setMessages={setMessages}
            onProject={(next) => {
              setHistory((old) => [...old.slice(-19), project]);
              setProject(next);
              notify("Agent applied multi-file changes.");
            }}
            targetedRequest={targetedRequest}
            onTargetedRequestConsumed={() => setTargetedRequest("")}
          />
        </aside>
      </div>

      <Questions
        open={questionsOpen}
        onClose={() => setQuestionsOpen(false)}
        onComplete={(brief) => {
          setMessages((old) => [...old, {
            id: crypto.randomUUID(),
            role: "user",
            content: brief,
            createdAt: Date.now(),
            mode: "build"
          }]);
          notify("Discovery brief added to the agent.");
        }}
      />

      <Settings open={settingsOpen} config={provider} onChange={setProvider} onClose={() => setSettingsOpen(false)} />

      {toast ? <div className="toast">{toast}</div> : null}
    </main>
  );
}
