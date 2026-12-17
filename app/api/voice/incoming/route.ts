import type { NextRequest } from "next/server";

import { GREETING } from "@/lib/checkpill/voice/assistant";
import { speechHints, voiceConfig, voiceUrls } from "@/lib/checkpill/voice/config";
import { isFromTwilio } from "@/lib/checkpill/voice/twilio-signature";

/*
  Twilio calls this when someone dials CheckPill's number. It answers with TwiML that hands the call
  to ConversationRelay, which turns speech to text, sends it to /api/voice/relay, and speaks the replies.
*/

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "&apos;");
}

function twiml(body: string): Response {
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${body}</Response>`, {
    headers: { "Content-Type": "text/xml; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  const { authToken, ready } = voiceConfig();
  const urls = voiceUrls();

  const form = await request.formData().catch(() => null);
  const params: Record<string, string> = {};
  form?.forEach((value, key) => {
    if (typeof value === "string") params[key] = value;
  });

  if (!isFromTwilio(authToken, request.headers.get("x-twilio-signature"), [urls.incoming], params)) {
    return new Response("Forbidden", { status: 403 });
  }

  if (!ready) {
    return twiml("<Say>Sorry, CheckPill's phone line isn't set up yet. Please try again later.</Say><Hangup/>");
  }

  const relay = [
    `url="${escapeXml(urls.relayWss)}"`,
    `welcomeGreeting="${escapeXml(GREETING)}"`,
    `language="en-US"`,
    `interruptible="any"`,
    `hints="${escapeXml(speechHints)}"`,
  ].join(" ");

  return twiml(`<Connect><ConversationRelay ${relay} /></Connect>`);
}
