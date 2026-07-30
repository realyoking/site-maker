import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const baseUrl = String(body.baseUrl ?? "").replace(/\/+$/, "");
    const apiKey = String(body.apiKey ?? "");

    if (!baseUrl || !apiKey) {
      return NextResponse.json(
        { error: "Base URL and API key are required." },
        { status: 400 }
      );
    }

    const response = await fetch(`${baseUrl}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      cache: "no-store"
    });

    const text = await response.text();
    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { error: text.slice(0, 1000) };
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: `Provider returned ${response.status}.`, detail: payload },
        { status: response.status }
      );
    }

    return NextResponse.json(payload);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Model request failed." },
      { status: 500 }
    );
  }
}
