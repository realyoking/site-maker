import { sendChat, readResponseText } from "./provider";
import type {
  AgentMode,
  AgentResponse,
  Project,
  ProviderConfig,
  SelectionContext
} from "./types";
import { projectToPrompt } from "./project";

const SYSTEM = `
You are Forge Agent, a senior product engineer and UI designer inside a
Vercel-style AI website builder.

Your job is to modify a real multi-file project, not produce a toy HTML
snippet.

Always reason about:
- information architecture
- responsive layout
- accessibility
- loading, empty, error and success states
- keyboard navigation
- semantic HTML
- maintainable component boundaries
- consistent design tokens
- mobile and desktop behavior
- realistic copy and product UX

The project may use Next.js + React + TypeScript + CSS. Keep the framework
already selected by the user. Do not introduce a build dependency unless the
user explicitly asks for one.

Return ONLY valid JSON with this shape:
{
  "message": "short human-readable summary",
  "tasks": [
    {"id":"...", "title":"...", "detail":"...", "status":"todo|running|done|error"}
  ],
  "changes": [
    {"path":"app/page.tsx","action":"create|update|delete","content":"...", "reason":"..."}
  ],
  "commands": []
}

For unchanged files, do not return them.
For deleted files, omit content.
Do not wrap JSON in markdown fences.
`;

function extractJson(raw: string): AgentResponse {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as AgentResponse;
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first >= 0 && last > first) {
      return JSON.parse(cleaned.slice(first, last + 1)) as AgentResponse;
    }
    throw new Error("The model returned an invalid agent response.");
  }
}

export async function runAgent(options: {
  config: ProviderConfig;
  project: Project;
  prompt: string;
  mode: AgentMode;
  selection?: SelectionContext | null;
}) {
  const selection = options.selection
    ? `\nSELECTED ELEMENT:\n${JSON.stringify(options.selection, null, 2)}`
    : "";

  const user = `
MODE: ${options.mode}

USER REQUEST:
${options.prompt}

PROJECT:
${project.name}
${project.description}

CURRENT FILES:
${projectToPrompt(options.project)}

${selection}

Return a complete set of precise file changes.
`;

  const response = await sendChat(options.config, {
    stream: false,
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: user }
    ]
  });

  const raw = await readResponseText(response);
  const outer = JSON.parse(raw);
  const content = outer?.choices?.[0]?.message?.content;

  if (typeof content !== "string") {
    throw new Error("The provider returned no assistant content.");
  }

  return extractJson(content);
}
