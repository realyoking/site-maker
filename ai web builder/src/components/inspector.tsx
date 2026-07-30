"use client";

import { useState } from "react";
import type { SelectionContext } from "../lib/types";

export function Inspector({
  selection,
  onTarget
}: {
  selection: SelectionContext | null;
  onTarget: (instruction: string) => void;
}) {
  const [note, setNote] = useState("");

  if (!selection) {
    return (
      <div className="inspector">
        <div className="section-title">INSPECTOR</div>
        <div className="empty">Click an element in Preview to target it with the agent.</div>
      </div>
    );
  }

  return (
    <div className="inspector">
      <div className="section-title">SELECTED ELEMENT</div>
      <div className="inspector-title">&lt;{selection.tag}&gt;</div>
      <div className="kv"><span>Size</span><strong>{Math.round(selection.rect.width)} × {Math.round(selection.rect.height)}px</strong></div>
      <div className="kv"><span>Path</span><strong>{selection.path.join(" › ")}</strong></div>
      <div className="section-title" style={{ marginTop: 10 }}>VISIBLE TEXT</div>
      <textarea className="prompt" style={{ minHeight: 60 }} value={selection.text} readOnly />
      <div className="section-title" style={{ marginTop: 10 }}>TARGETED REQUEST</div>
      <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. make this CTA more premium" />
      <div className="quick">
        <button onClick={() => onTarget("Polish this selected element while preserving the surrounding layout.")}>Polish</button>
        <button onClick={() => onTarget("Make this selected element fully responsive.")}>Responsive</button>
        <button onClick={() => onTarget("Improve keyboard and screen-reader accessibility.")}>A11y</button>
      </div>
      <button className="btn primary" style={{ width: "100%" }} onClick={() => onTarget(note || "Improve the selected element.")}>
        Ask agent about selection
      </button>
    </div>
  );
}
