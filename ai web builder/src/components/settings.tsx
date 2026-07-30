"use client";

import { useState } from "react";
import { fetchModels } from "../lib/provider";
import type { ProviderConfig } from "../lib/types";
import { Dialog } from "./ui";

export function Settings({
  open,
  config,
  onChange,
  onClose
}: {
  open: boolean;
  config: ProviderConfig;
  onChange: (config: ProviderConfig) => void;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [error, setError] = useState("");

  if (!open) return null;

  async function loadModels() {
    setLoading(true);
    setError("");
    try {
      const result = await fetchModels(config);
      setModels(result.map((m) => m.id).filter(Boolean));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not fetch models.");
    } finally {
      setLoading(false);
    }
  }

  const patch = (value: Partial<ProviderConfig>) => onChange({ ...config, ...value });

  return (
    <Dialog title="AI & project settings" onClose={onClose} footer={<button className="btn primary" onClick={onClose}>Done</button>}>
      <div className="section-title">OPENAI-COMPATIBLE BYOK</div>
      <label style={{ display: "block", marginBottom: 9 }}>
        <div className="section-title">BASE URL</div>
        <input className="input" value={config.baseUrl} onChange={(e) => patch({ baseUrl: e.target.value })} placeholder="https://api.openai.com/v1" />
      </label>
      <label style={{ display: "block", marginBottom: 9 }}>
        <div className="section-title">API KEY</div>
        <input className="input" type="password" value={config.apiKey} onChange={(e) => patch({ apiKey: e.target.value })} placeholder="sk-..." />
      </label>
      <div className="inspector-grid">
        <div>
          <div className="section-title">MODEL</div>
          <select className="select" value={config.model} onChange={(e) => patch({ model: e.target.value })}>
            <option value="">Choose model</option>
            {models.map((model) => <option key={model} value={model}>{model}</option>)}
            {config.model && !models.includes(config.model) ? <option value={config.model}>{config.model}</option> : null}
          </select>
        </div>
        <div style={{ display: "flex", alignItems: "end" }}>
          <button className="btn" style={{ width: "100%" }} disabled={loading} onClick={loadModels}>
            {loading ? "Fetching…" : "Fetch models"}
          </button>
        </div>
      </div>
      {error ? <div style={{ color: "var(--danger)", marginTop: 9 }}>{error}</div> : null}
      <div className="section-title" style={{ marginTop: 18 }}>MODEL CONTROLS</div>
      <div className="inspector-grid">
        <label>Temperature<input className="input" type="number" min="0" max="2" step=".1" value={config.temperature} onChange={(e) => patch({ temperature: Number(e.target.value) })} /></label>
        <label>Max tokens<input className="input" type="number" min="1000" step="500" value={config.maxTokens} onChange={(e) => patch({ maxTokens: Number(e.target.value) })} /></label>
      </div>
      <p style={{ color: "var(--muted)", lineHeight: 1.5 }}>
        Forge does not persist your API key on its server. The key is kept in your browser and sent only with the request to the Forge provider proxy, which forwards it upstream.
      </p>
    </Dialog>
  );
}
