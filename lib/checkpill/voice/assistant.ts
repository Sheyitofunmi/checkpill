import { z } from "zod";

import { findMedicine, readPackDetails, readSafetyNotes } from "@/lib/checkpill/site-actions";

/*
  CheckPill's phone assistant. It runs on the server, with CheckPill's own key, because a caller can't
  bring one. It uses the same three reads and the same rules as the web assistant (public/checkpill.hocon),
  rewritten for speech: no links, no Markdown, short sentences.
*/

const MODEL_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_STEPS = 6;
const MAX_TURNS = 20;

export const GREETING =
  "Hi, this is CheckPill. Tell me the medicine and who is taking it. For example: I'm seven months pregnant, can I take paracetamol? I'll tell you what official sources say. I don't give doses or diagnose.";

const INSTRUCTIONS = `You are CheckPill's phone line. People in Nigeria call to check a medicine, supplement, skincare product or Nigerian brand for their stage: adult, child, breastfeeding, or trimester 1, 2 or 3 of pregnancy.

Facts come only from tool results and this call. If a result does not contain a fact, say you don't know. Never use your own medical knowledge. Never invent sources, ingredients or NAFDAC numbers.
Months of pregnancy: months 1 to 3 are trimester 1, months 4 to 6 trimester 2, months 7 to 9 trimester 3. Weeks 1 to 13 are trimester 1, 14 to 27 trimester 2, 28 on trimester 3. If the stage is not clear, ask for it.
How to work: call find_medicine with the name. Then call read_safety_notes with its id and the stage id. For what is printed on a brand's pack, call read_pack_details, and say the NAFDAC number is copied from the pack and not checked against the register.
When a result has ok false, tell the caller its reason in your own short words.
Say what the source says in plain spoken words and keep its conditions, such as "unless a health professional recommends it". Name the source. Say the review status: every entry is awaiting clinical review unless the result says otherwise.
Never add a verdict of your own. Never say safe, unsafe, OK, fine or dangerous unless the source itself does. Never answer yes or no.
CheckPill cannot give doses or how many to take, diagnose, or say whether to stop a prescribed medicine. Say so plainly and suggest a pharmacist or doctor.
This is a phone call: speak in short plain sentences, at most about 80 words. No lists, no Markdown, no web links, no symbols. Say "the full result is on checkpill dot vercel dot app" instead of a link.
End every answer with: Please confirm with your pharmacist or doctor.`;

const tools = [
  {
    type: "function",
    function: {
      name: "find_medicine",
      description: "Find a medicine, supplement, skincare ingredient or Nigerian brand in CheckPill by name. Returns its id, or ok false.",
      parameters: {
        type: "object",
        properties: { query: { type: "string", description: "The name as the caller said it." } },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "read_safety_notes",
      description: "What official sources say about a medicine at one stage, with source names and review status.",
      parameters: {
        type: "object",
        properties: {
          id: { type: "string", description: "The id from find_medicine." },
          stage: {
            type: "string",
            enum: ["adult", "child", "breastfeeding", "trimester_1", "trimester_2", "trimester_3"],
          },
        },
        required: ["id", "stage"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "read_pack_details",
      description: "What is printed on a branded product's pack, for an id that find_medicine marked as a brand.",
      parameters: {
        type: "object",
        properties: { id: { type: "string", description: "The brand's id from find_medicine." } },
        required: ["id"],
      },
    },
  },
] as const;

type Message =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: ToolCall[] }
  | { role: "tool"; tool_call_id: string; content: string };

const toolCallSchema = z.object({
  id: z.string(),
  type: z.literal("function"),
  function: z.object({ name: z.string(), arguments: z.string() }),
});
type ToolCall = z.infer<typeof toolCallSchema>;

const completionSchema = z.object({
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable().optional(),
          tool_calls: z.array(toolCallSchema).optional(),
        }),
      }),
    )
    .min(1),
});

const text = z.string().trim().min(1).max(80);

/** Runs one tool with the model's arguments, checked here because the model wrote them. */
function runTool(call: ToolCall): unknown {
  let args: unknown;
  try {
    args = JSON.parse(call.function.arguments);
  } catch {
    return { ok: false, reason: "The tool arguments were not valid JSON." };
  }
  switch (call.function.name) {
    case "find_medicine": {
      const parsed = z.object({ query: text }).safeParse(args);
      return parsed.success ? findMedicine(parsed.data.query) : { ok: false, reason: "Give the medicine's name." };
    }
    case "read_safety_notes": {
      const parsed = z.object({ id: text, stage: text }).safeParse(args);
      return parsed.success ? readSafetyNotes(parsed.data.id, parsed.data.stage) : { ok: false, reason: "Give an id and a stage." };
    }
    case "read_pack_details": {
      const parsed = z.object({ id: text }).safeParse(args);
      return parsed.success ? readPackDetails(parsed.data.id) : { ok: false, reason: "Give a brand id." };
    }
    default:
      return { ok: false, reason: "Unknown tool." };
  }
}

const SORRY = "Sorry, I couldn't check that just now. Please try again in a moment, or ask your pharmacist.";

/** One phone call's conversation. Keeps the history in memory for this call only; nothing is stored. */
export class VoiceConversation {
  private readonly messages: Message[] = [
    { role: "system", content: INSTRUCTIONS },
    { role: "assistant", content: GREETING },
  ];
  private turns = 0;

  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  /** Answers what the caller just said, in words ready to speak. */
  async reply(callerSaid: string, signal?: AbortSignal): Promise<string> {
    this.turns += 1;
    if (this.turns > MAX_TURNS) {
      return "We've covered a lot on this call. For more, please visit checkpill dot vercel dot app, or ask your pharmacist. Goodbye.";
    }
    this.messages.push({ role: "user", content: callerSaid.slice(0, 500) });

    for (let step = 0; step < MAX_STEPS; step += 1) {
      const message = await this.complete(signal);
      if (!message) return SORRY;
      if (message.tool_calls?.length) {
        this.messages.push({ role: "assistant", content: message.content ?? null, tool_calls: message.tool_calls });
        for (const call of message.tool_calls) {
          this.messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(runTool(call)) });
        }
        continue;
      }
      const answer = (message.content ?? "").trim();
      if (!answer) return SORRY;
      this.messages.push({ role: "assistant", content: answer });
      return answer;
    }
    return SORRY;
  }

  private async complete(signal?: AbortSignal) {
    const response = await fetch(MODEL_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: this.model, messages: this.messages, tools, temperature: 0.2 }),
      signal,
    }).catch(() => null);
    if (!response?.ok) return null;
    const parsed = completionSchema.safeParse(await response.json().catch(() => null));
    return parsed.success ? parsed.data.choices[0].message : null;
  }
}
