import { searchNames } from "@/lib/checkpill/data";
import { siteConfig } from "@/lib/site";

/*
  Server-only settings for the phone line. Set them in Vercel's environment variables, never in code.
  TWILIO_AUTH_TOKEN: checks that calls really come from Twilio.
  GROQ_API_KEY: the model CheckPill uses on calls (callers can't bring their own key).
  VOICE_MODEL: optional; defaults to openai/gpt-oss-120b on Groq.
*/
export function voiceConfig() {
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim() ?? "";
  const apiKey = process.env.GROQ_API_KEY?.trim() ?? "";
  const model = process.env.VOICE_MODEL?.trim() || "openai/gpt-oss-120b";
  return { authToken, apiKey, model, ready: Boolean(authToken && apiKey) };
}

/** The addresses Twilio is told to use, built from NEXT_PUBLIC_SITE_URL. */
export function voiceUrls() {
  const base = new URL(siteConfig.url);
  return {
    incoming: `${base.origin}/api/voice/incoming`,
    relayWss: `wss://${base.host}/api/voice/relay`,
    relayHttps: `https://${base.host}/api/voice/relay`,
  };
}

/** Medicine and brand names, to help speech recognition hear them. */
export const speechHints = searchNames.slice(0, 100).join(",");
