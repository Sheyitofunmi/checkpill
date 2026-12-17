// CheckPill's three read-only actions, shared by the page (site-actions.js) and by other
// agent sites (bridge/bridge-actions.js). Each one asks CheckPill's own server, which runs
// the same code as the checker and the result page. None of them changes anything.

const STAGES = ["adult", "child", "breastfeeding", "trimester_1", "trimester_2", "trimester_3"];

/**
 * Builds the action definitions, with the same names and inputs on the page and in the bridge.
 */
export class CheckPillReads {
  /**
   * :param extra: Fields added to every definition, such as the bridge's availability.
   * :return: The three action definitions.
   */
  static definitions(extra = {}) {
    return [
      {
        name: "find_medicine",
        description: "Find a medicine, supplement, skincare ingredient or Nigerian brand in CheckPill's open dataset by the name the visitor typed. Returns its id, name, kind and whether it is a branded product, or ok false when CheckPill does not know it. Call it first, before the other CheckPill tools. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["query"],
          properties: {
            query: { type: "string", minLength: 1, maxLength: 80, description: "The medicine or brand name, as the visitor wrote it." },
          },
        },
        execute: (args) => CheckPillReads.ask("find-medicine", { query: args.query }),
        ...extra,
      },
      {
        name: "read_safety_notes",
        description: "Read what official public sources say about a medicine at one stage, for each ingredient, with the source's name and link, the review status and the address of CheckPill's result page. Call it after find_medicine, with its id. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["id", "stage"],
          properties: {
            id: { type: "string", minLength: 1, maxLength: 60, description: "The id from find_medicine." },
            stage: { type: "string", enum: STAGES, description: "Who is taking it: adult, child, breastfeeding, or the trimester of pregnancy (1 = weeks 1-13, 2 = weeks 14-27, 3 = week 28 on)." },
          },
        },
        execute: (args) => CheckPillReads.ask("safety-notes", { id: args.id, stage: args.stage }),
        ...extra,
      },
      {
        name: "read_pack_details",
        description: "Read what is printed on a branded product's pack: ingredients, strength, form, maker and the NAFDAC number as printed, which CheckPill has not checked against the NAFDAC register. Call it only for an id that find_medicine marked as a brand. Changes nothing.",
        effect: "read",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["id"],
          properties: {
            id: { type: "string", minLength: 1, maxLength: 60, description: "The brand's id from find_medicine." },
          },
        },
        execute: (args) => CheckPillReads.ask("pack-details", { id: args.id }),
        ...extra,
      },
    ];
  }

  /**
   * Ask CheckPill's server for one read.
   *
   * :param action: The server's read, such as "safety-notes".
   * :param params: Its query parameters.
   * :return: The server's answer: the data, or {ok: false, reason}.
   * :raises Error: When the server cannot be reached or answers with an error page.
   */
  static async ask(action, params) {
    const url = new URL(`/api/agent/${action}`, import.meta.url);
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    const body = await response.json().catch(() => null);
    if (body && typeof body === "object" && "ok" in body) {
      // A refusal from the site (bad input, unknown medicine) is an answer, not a failure.
      return body;
    }
    throw new Error(`CheckPill answered ${response.status}.`);
  }
}
