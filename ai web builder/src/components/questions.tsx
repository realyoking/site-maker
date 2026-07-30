"use client";

import { useState } from "react";
import { Dialog } from "./ui";

const steps = [
  {
    title: "What are you building?",
    description: "Choose the closest starting point. Forge will still customize everything.",
    options: [
      ["Landing Page", "Marketing site, launch page, waitlist or product intro"],
      ["SaaS Dashboard", "App shell, analytics, tables, settings and workflows"],
      ["Portfolio", "Personal site, agency, case studies and work showcase"],
      ["Web App", "Interactive product with forms, states and user flows"]
    ]
  },
  {
    title: "Which parts of the experience should we focus on?",
    description: "Select everything that matters for this project.",
    options: [
      ["Navigation & Layout", "Responsive headers, sidebars, sections and page structure"],
      ["Forms & Inputs", "Text inputs, validation, selects and multi-choice controls"],
      ["Data & Workflows", "Tables, status cards, filters, actions and task flows"],
      ["Full End-to-End Experience", "Connect the journey from first screen to completion"]
    ]
  },
  {
    title: "What should the interface feel like?",
    description: "Pick a visual direction for the first generated version.",
    options: [
      ["Vercel Minimal", "Crisp, restrained, technical and monochrome"],
      ["Soft SaaS", "Friendly cards, subtle surfaces and rounded controls"],
      ["Editorial", "Typography-forward, spacious and premium"],
      ["Bold Startup", "High contrast, expressive type and strong calls to action"]
    ]
  },
  {
    title: "Which interactive pieces do you need?",
    description: "Forge will wire these using React and browser APIs.",
    options: [
      ["Multi-choice", "Selectable options with clear active states"],
      ["Input", "Accessible text, email, URL and search fields"],
      ["To-do List", "Add, complete, delete and persist tasks"],
      ["Modal / Dialog", "Keyboard-friendly overlays and confirmation flows"]
    ]
  },
  {
    title: "Any other requirements?",
    description: "Tell Forge about pages, integrations, accessibility or responsive behavior.",
    options: [
      ["Mobile-first", "Prioritize small screens and touch-friendly controls"],
      ["Accessibility", "Semantic HTML, keyboard support and visible focus states"],
      ["Dark mode", "Include a polished dark theme and theme toggle"],
      ["Production polish", "Loading, empty, error and success states"]
    ]
  }
];

export function Questions({
  open,
  onClose,
  onComplete
}: {
  open: boolean;
  onClose: () => void;
  onComplete: (brief: string) => void;
}) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<Set<number>[]>(() => steps.map(() => new Set()));
  const [other, setOther] = useState("");

  if (!open) return null;

  const current = steps[step];

  function toggle(index: number) {
    setSelected((old) => {
      const next = old.map((set) => new Set(set));
      if (next[step].has(index)) next[step].delete(index);
      else next[step].add(index);
      return next;
    });
  }

  function finish() {
    const sections = steps
      .map((s, index) => {
        const answers = [...selected[index]].map((i) => s.options[i][0]);
        return answers.length ? `${s.title}: ${answers.join(", ")}` : "";
      })
      .filter(Boolean);

    const brief = [
      "Create a polished production-quality product from this discovery brief.",
      ...sections,
      other.trim() ? `Other requirements: ${other.trim()}` : ""
    ].filter(Boolean).join("\n");

    onComplete(brief);
    onClose();
  }

  return (
    <Dialog
      title="Questions"
      onClose={onClose}
      footer={
        <>
          <button className="btn" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Back</button>
          <div style={{ flex: 1 }} />
          <button className="btn primary" onClick={() => step === steps.length - 1 ? finish() : setStep((s) => s + 1)}>
            {step === steps.length - 1 ? "Create project" : "Next"}
          </button>
        </>
      }
    >
      <h2 style={{ margin: "0 0 6px", fontSize: 20, letterSpacing: "-.03em" }}>{current.title}</h2>
      <p style={{ margin: "0 0 15px", color: "var(--muted)" }}>{current.description}</p>
      {current.options.map((option, index) => (
        <button
          key={option[0]}
          className={`question-option ${selected[step].has(index) ? "selected" : ""}`}
          onClick={() => toggle(index)}
        >
          <span style={{ width: 18, height: 18, border: "1px solid #999", borderRadius: 5, display: "grid", placeItems: "center", flex: "none" }}>
            {selected[step].has(index) ? "✓" : ""}
          </span>
          <span>
            <b>{option[0]}</b>
            <span>{option[1]}</span>
          </span>
        </button>
      ))}
      <input className="input" placeholder="Other" value={other} onChange={(e) => setOther(e.target.value)} />
      <div className="progress" aria-label={`Step ${step + 1} of ${steps.length}`}>
        {steps.map((_, index) => <i className={index === step ? "active" : ""} key={index} />)}
      </div>
    </Dialog>
  );
}
