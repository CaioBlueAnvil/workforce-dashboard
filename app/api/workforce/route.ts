import { NextResponse } from "next/server";

export const runtime = "nodejs"; // safe default for webhook calls

export async function GET() {
  const url = process.env.N8N_WEBHOOK_URL;

  if (!url) {
    return NextResponse.json(
      { error: "Missing N8N_WEBHOOK_URL env var" },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "Accept": "application/json" },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: "n8n webhook error", status: res.status, body: text.slice(0, 500) },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch (e: any) {
    return NextResponse.json(
      { error: "Failed to reach n8n", details: e?.message ?? String(e) },
      { status: 502 }
    );
  }
}
