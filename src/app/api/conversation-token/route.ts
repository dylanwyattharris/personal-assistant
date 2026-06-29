import { NextResponse } from "next/server";

const AGENT_ID = "agent_3301kwa4f42afyd83jw9s810akgr";

export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "ELEVENLABS_API_KEY is not configured" },
      { status: 500 }
    );
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${AGENT_ID}`,
    { headers: { "xi-api-key": apiKey } }
  );

  if (!response.ok) {
    const text = await response.text();
    console.error("ElevenLabs token error:", response.status, text);
    return NextResponse.json(
      { error: "Failed to generate conversation token" },
      { status: response.status }
    );
  }

  const body = await response.json();
  return NextResponse.json({ token: body.token });
}
