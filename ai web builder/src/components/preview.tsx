"use client";

import { useEffect, useMemo, useState } from "react";
import type { Project, ProjectFile, SelectionContext } from "../lib/types";

function sourceFor(project: Project) {
  const page = project.files.find((f) => f.path === "app/page.tsx")?.content ?? "";
  const css = project.files.find((f) => f.path === "app/globals.css")?.content ?? "";

  // This preview intentionally supports a useful subset of JSX so users can
  // see generated static UI without requiring a build inside the browser.
  const text = page
    .replace(/import[\s\S]*?;\n/g, "")
    .replace(/export default function [^{]+\{/g, "")
    .replace(/\n\}/g, "")
    .replace(/return\s*\(/, "")
    .replace(/\);\s*$/g, "")
    .replace(/className=/g, "class=")
    .replace(/<button([^>]*)>([\s\S]*?)<\/button>/g, "<button$1>$2</button>");

  return `<!doctype html>
<html><head><meta name="viewport" content="width=device-width, initial-scale=1">
<style>${css}</style></head><body>
<div id="forge-root">${text}</div>
<script>
document.addEventListener("click", function(event) {
  event.preventDefault();
  var target = event.target;
  var path = [];
  var node = target;
  while (node && path.length < 5) {
    path.push(node.tagName.toLowerCase());
    node = node.parentElement;
  }
  window.parent.postMessage({
    type: "select",
    path: path,
    tag: target.tagName.toLowerCase(),
    text: (target.innerText || "").slice(0, 180),
    html: target.outerHTML.slice(0, 1600),
    rect: { width: target.getBoundingClientRect().width, height: target.getBoundingClientRect().height }
  }, "*");
}, true);
window.addEventListener("error", function(e) {
  window.parent.postMessage({ type: "runtime-error", message: e.message }, "*");
});
<\/script></body></html>`;
}

export function Preview({
  project,
  onSelect
}: {
  project: Project;
  onSelect: (selection: SelectionContext) => void;
}) {
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const srcDoc = useMemo(() => sourceFor(project), [project]);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const listener = (event: MessageEvent) => {
      if (event.data?.type === "select") onSelect(event.data as SelectionContext);
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, [onSelect]);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div className="toolbar">
        <div className="tabs">
          {(["desktop", "tablet", "mobile"] as const).map((item) => (
            <button key={item} className={`tab ${viewport === item ? "active" : ""}`} onClick={() => setViewport(item)}>
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
        <button className="btn" style={{ marginLeft: "auto" }} onClick={() => setReload((r) => r + 1)}>Refresh</button>
      </div>
      <div className="preview-shell">
        <div className={`preview-frame ${viewport !== "desktop" ? viewport : ""}`} key={reload}>
          <iframe title="Website preview" srcDoc={srcDoc} sandbox="allow-scripts" />
        </div>
      </div>
    </div>
  );
}
