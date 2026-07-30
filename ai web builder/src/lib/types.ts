export type FileKind =
  | "tsx"
  | "ts"
  | "css"
  | "json"
  | "md"
  | "html"
  | "js"
  | "svg"
  | "asset";

export type ProjectFile = {
  id: string;
  path: string;
  kind: FileKind;
  content: string;
  language: string;
  readonly?: boolean;
};

export type ProjectRoute = {
  id: string;
  path: string;
  title: string;
  fileId: string;
  isHome?: boolean;
};

export type ProjectAsset = {
  id: string;
  name: string;
  mime: string;
  dataUrl: string;
  size: number;
};

export type ProjectSettings = {
  framework: "next" | "static";
  styling: "css" | "tailwind";
  typescript: boolean;
  accessibility: boolean;
  responsive: boolean;
  darkMode: boolean;
  autoSave: boolean;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  files: ProjectFile[];
  routes: ProjectRoute[];
  assets: ProjectAsset[];
  settings: ProjectSettings;
  activeFileId: string;
  activeRouteId: string;
};

export type ProviderConfig = {
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
};

export type AgentMode = "ask" | "plan" | "build" | "fix" | "refactor" | "review";

export type AgentMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: number;
  mode?: AgentMode;
};

export type AgentTask = {
  id: string;
  title: string;
  detail: string;
  status: "todo" | "running" | "done" | "error";
};

export type AgentChange = {
  path: string;
  action: "create" | "update" | "delete";
  content?: string;
  reason: string;
};

export type AgentResponse = {
  message: string;
  tasks: AgentTask[];
  changes: AgentChange[];
  commands?: string[];
};

export type ModelInfo = {
  id: string;
  object?: string;
  created?: number;
  owned_by?: string;
};

export type PreviewMessage =
  | {
      type: "select";
      path: string[];
      tag: string;
      text: string;
      html: string;
      rect: { width: number; height: number };
    }
  | {
      type: "runtime-error";
      message: string;
      stack?: string;
    };

export type SelectionContext = {
  path: string[];
  tag: string;
  text: string;
  html: string;
  rect: { width: number; height: number };
};

export type CommandItem = {
  id: string;
  label: string;
  shortcut?: string;
  group: string;
  run: () => void;
};
