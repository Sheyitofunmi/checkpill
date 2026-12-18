import { upgradeWebSocket } from "@vercel/functions";
import type { NextRequest } from "next/server";
import { z } from "zod";

import { VoiceConversation } from "@/lib/checkpill/voice/assistant";
import { voiceConfig, voiceUrls } from "@/lib/checkpill/voice/config";
import { isFromTwilio } from "@/lib/checkpill/voice/twilio-signature";

/*
  The WebSocket that Twilio ConversationRelay opens for each call.
  Twilio sends what the caller said; we answer with text, which Twilio speaks.
  Nothing from the call is stored. The conversation lives in memory until the call ends.
*/

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const fromTwilio = z.discriminatedUnion("type", [
  z.object({ type: z.literal("setup") }).passthrough(),
  z.object({ type: z.literal("prompt"), voicePrompt: z.string(), last: z.boolean().optional() }).passthrough(),
  z.object({ type: z.literal("interrupt") }).passthrough(),
  z.object({ type: z.literal("dtmf") }).passthrough(),
  z.object({ type: z.literal("error"), description: z.string().optional() }).passthrough(),
]);

export async function GET(request: NextRequest) {
  const { authToken, apiKey, model, ready } = voiceConfig();
  const urls = voiceUrls();

  if (!ready) return new Response("Not configured", { status: 503 });
  if (!isFromTwilio(authToken, request.headers.get("x-twilio-signature"), [urls.relayWss, urls.relayHttps])) {
    return new Response("Forbidden", { status: 403 });
  }

  return upgradeWebSocket((ws) => {
    const conversation = new VoiceConversation(apiKey, model);
    let pending: AbortController | null = null;

    const say = (token: string) => ws.send(JSON.stringify({ type: "text", token, last: true }));

    ws.on("message", async (raw) => {
      let data: unknown;
      try {
        data = JSON.parse(raw.toString());
      } catch {
        return;
      }
      const parsed = fromTwilio.safeParse(data);
      if (!parsed.success) return;
      const message = parsed.data;

      if (message.type === "interrupt") {
        // The caller talked over the answer: drop the reply that's still being worked out.
        pending?.abort();
        return;
      }
      if (message.type !== "prompt" || message.last === false || !message.voicePrompt.trim()) return;

      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const answer = await conversation.reply(message.voicePrompt, controller.signal);
      if (!controller.signal.aborted && ws.readyState === ws.OPEN) say(answer);
    });

    ws.on("close", () => pending?.abort());
  });
}
