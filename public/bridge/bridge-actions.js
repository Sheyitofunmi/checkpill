// The reads CheckPill shares with other agent sites, through its action bridge.
// They return only what CheckPill's public pages show, so every site may call them.
// Nothing here reads a page or anything one visitor did.
import { CheckPillReads } from "../checkpill-reads.js";

export function registerActions(actions) {
  for (const definition of CheckPillReads.definitions({ availability: "bridge", callerOrigins: ["*"] })) {
    actions.register(definition);
  }
}
