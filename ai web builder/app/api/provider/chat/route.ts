import { NextRequest } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const baseUrl = String(body.baseUrl ?? "").replace(/\/+$/, "");
    const apiKey = String(body.apiKey ?? "");
    const model = String(body.model ?? "");

    if (!baseUrl || !apiKey || !model) {
      return new Response(
        JSON.stringify({ error: "Base URL, API key and model are required." }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(
      () => controller.abort(),
      Math.min(Number(body.timeoutMs ?? 90000), 180000)
    );

    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        temperature: Number(body.temperature ?? 0.2),
        max_tokens: Number(body.maxTokens ?? 12000),
        stream: Boolean(body.stream),
        messages: Array.isArray(body.messages) ? body.messages : []
      }),
      signal: controller.signal,
      cache: "no-store"
    });

    clearTimeout(timeout);

    if (!upstream.ok) {
      const text = await upstream.text();
      return new Response(
        JSON.stringify({
          error: `Provider returned ${upstream.status}.`,
          detail: text.slice(0, 4000)
        }),
        { status: upstream.status, headers: { "Content-Type": "application/json" } }
      );
    }

    const headers = new Headers();
    headers.set(
      "Content-Type",
      body.stream ? "text/event-stream; charset=utf-8" : "application/json"
    );
    headers.set("Cache-Control", "no-cache, no-transform");
    headers.set("X-Accel-Buffering", "no");

    return new Response(upstream.body, {
      status: upstream.status,
      headers
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "AI request failed."
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
