import type { Project, ProviderConfig, AgentMessage } from "./types";

const PROJECT_KEY = "forge-v5-project";
const PROVIDER_KEY = "forge-v5-provider";
const CHAT_KEY = "forge-v5-chat";

export function loadProject(): Project | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PROJECT_KEY);
    return raw ? JSON.parse(raw) as Project : null;
  } catch {
    return null;
  }
}

export function saveProject(project: Project) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROJECT_KEY, JSON.stringify(project));
}

export function loadProvider(): ProviderConfig {
  if (typeof window === "undefined") {
    return {
      baseUrl: "https://api.openai.com/v1",
      apiKey: "",
      model: "",
      temperature: 0.2,
      maxTokens: 12000,
      timeoutMs: 90000
    };
  }
  try {
    const raw = localStorage.getItem(PROVIDER_KEY);
    if (raw) return JSON.parse(raw) as ProviderConfig;
  } catch {}
  return {
    baseUrl: "https://api.openai.com/v1",
    apiKey: "",
    model: "",
    temperature: 0.2,
    maxTokens: 12000,
    timeoutMs: 90000
  };
}

export function saveProvider(config: ProviderConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROVIDER_KEY, JSON.stringify(config));
}

export function loadChat(): AgentMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CHAT_KEY);
    return raw ? JSON.parse(raw) as AgentMessage[] : [];
  } catch {
    return [];
  }
}

export function saveChat(messages: AgentMessage[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-100)));
}
