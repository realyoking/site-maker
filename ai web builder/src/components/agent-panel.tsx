"use client";

import { useEffect, useState } from "react";
import { Bot, LoaderCircle, Sparkles } from "lucide-react";
import type { AgentMode, AgentMessage, Project, ProviderConfig, SelectionContext } from "../lib/types";
import { runAgent } from "../lib/agent";
import { applyChanges } from "../lib/project";

const modes: AgentMode[] = ["ask", "plan", "build", "fix", "refactor", "review"];

export function AgentPanel({
  project,
  provider,
  selection,
  messages,
  setMessages,
  onProject,
  targetedRequest,
  onTargetedRequestConsumed
}: {
  project: Project;
  provider: ProviderConfig;
  selection: SelectionContext | null;
  messages: AgentMessage[];
  setMessages: React.Dispatch<React.SetStateAction<AgentMessage[]>>;
  onProject: (project: Project) => void;
  targetedRequest?: string;
  onTargetedRequestConsumed?: () => void;
}) {
  const [mode, setMode] = useState<AgentMode>("build");
  const [prompt, setPrompt] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (targetedRequest?.trim()) {
      void submit(targetedRequest);
      onTargetedRequestConsumed?.();
    }
  }, [targetedRequest]);

  async function submit(custom?: string) {
    const request = (custom ?? prompt).trim();
    if (!request || running) return;

    const userMessage: AgentMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: request,
      createdAt: Date.now(),
      mode
    };

    setMessages((old) => [...old, userMessage]);
    setPrompt("");
    setRunning(true);

    try {
      const result = await runAgent({
        config: provider,
        project,
        prompt: request,
        mode,
        selection
      });

      if (mode !== "ask" && result.changes?.length) {
        onProject(applyChanges(project, result.changes));
      }

      const assistant: AgentMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `${result.message}\n\n${result.changes?.length ?? 0} file changes.`,
        createdAt: Date.now(),
        mode
      };
      setMessages((old) => [...old, assistant]);
    } catch (error) {
      setMessages((old) => [
        ...old,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: `Agent error: ${error instanceof Error ? error.message : "Unknown error"}`,
          createdAt: Date.now(),
          mode
        }
      ]);
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <div className="agent-header">
        <div>
          <div className="agent-title"><Bot size={15} style={{ verticalAlign: "middle", marginRight: 5 }} /> Forge Agent</div>
          <div className="status"><span className={`dot ${provider.model ? "good" : ""}`} />{provider.model || "Configure a model"}</div>
        </div>
        {running ? <LoaderCircle size={16} className="spin" /> : <Sparkles size={16} />}
      </div>

      <div className="modebar">
        {modes.map((item) => (
          <button key={item} className={`mode ${mode === item ? "active" : ""}`} onClick={() => setMode(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="chat">
        {messages.length === 0 ? (
          <div className="empty">
            <strong>Build something real.</strong>
            <br />Try “Build a modern analytics SaaS with a sidebar, KPI cards, charts, table filters and settings.”
          </div>
        ) : messages.map((message) => (
          <div className={`message ${message.role}`} key={message.id}>
            <div className="role">{message.role === "user" ? "YOU" : "FORGE AGENT"} · {message.mode}</div>
            <div className="body">{message.content}</div>
          </div>
        ))}
      </div>

      <div className="composer">
        {selection ? (
          <div style={{ border: "1px solid #dbeafe", background: "#eff6ff", color: "#1e40af", padding: 7, borderRadius: 7, marginBottom: 7, fontSize: 10 }}>
            Targeting &lt;{selection.tag}&gt; · {selection.path.join(" › ")}
          </div>
        ) : null}

        <div className="quick">
          <button onClick={() => submit("Make the current project feel more polished and production-ready.")}>Polish</button>
          <button onClick={() => submit("Audit the project for responsive problems and fix them.")}>Responsive</button>
          <button onClick={() => submit("Audit the project for accessibility and fix issues.")}>A11y</button>
          <button onClick={() => submit("Review the architecture and suggest concrete improvements.")}>Review</button>
        </div>

        <textarea
          className="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit();
          }}
          placeholder="Describe what you want to build or change…"
        />
        <div className="agent-actions" style={{ marginTop: 7 }}>
          <button className="btn primary" disabled={running || !provider.model} onClick={() => submit()}>
            {running ? "Working…" : mode === "build" ? "Build" : `Run ${mode}`}
          </button>
          <button className="btn" disabled={running} onClick={() => setPrompt("")}>Clear</button>
        </div>
      </div>
    </>
  );
}
