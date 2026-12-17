// Registers CheckPill's reads with the agent runtime on CheckPill's own page.
// agent-manifest.json loads this module through "actions.module".
import { CheckPillReads } from "./checkpill-reads.js";

export function registerActions(actions) {
  for (const definition of CheckPillReads.definitions()) {
    actions.register(definition);
  }
}
