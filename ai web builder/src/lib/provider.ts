import type { ModelInfo, ProviderConfig } from "./types";

function normalizeBaseUrl(value: string) {
  return value.trim().replace(/\/+$/, "");
}

export async function fetchModels(config: ProviderConfig): Promise<ModelInfo[]> {
  const response = await fetch("/api/provider/models", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      baseUrl: normalizeBaseUrl(config.baseUrl),
      apiKey: config.apiKey
    })
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error ?? "Unable to fetch models.");
  }

  return Array.isArray(payload.data) ? payload.data : [];
}

export async function sendChat(
  config: ProviderConfig,
  body: {
    messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
    stream?: boolean;
  }
) {
  const response = await fetch("/api/provider/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      baseUrl: normalizeBaseUrl(config.baseUrl),
      apiKey: config.apiKey,
      model: config.model,
      temperature: config.temperature,
      maxTokens: config.maxTokens,
      timeoutMs: config.timeoutMs,
      ...body
    })
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.error ?? "AI request failed.");
  }

  return response;
}

export async function readResponseText(response: Response): Promise<string> {
  if (!response.body) return response.text();

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    result += decoder.decode(value, { stream: true });
  }

  return result;
}
