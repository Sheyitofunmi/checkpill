import { findEntryId, getEntry, isStageId, stageIds, stageLabel, type StageId } from "@/lib/checkpill/data";
import { en } from "@/lib/i18n/en";
import { siteConfig } from "@/lib/site";

/*
  The reads that CheckPill's assistant, and other agent sites, may call.
  They wrap the same functions the checker and the result page use, so the rules live in data.ts only.
  Every answer says that the entry is awaiting clinical review until a clinician signs it off.
*/

type Refusal = { ok: false; reason: string };

const notInCheckPill =
  "That one is not in CheckPill yet. This early version knows only the medicines in its open dataset. Ask your pharmacist or doctor about it.";

/** The full address of the result page for one medicine and stage, so other agent sites can link to it too. */
export function resultPath(id: string, stage: StageId): string {
  return `${siteConfig.url}/check/${id}?stage=${stage}`;
}

/** Finds the medicine a person typed: a Nigerian brand first, then an ingredient name. */
export function findMedicine(query: string): { ok: true; id: string; name: string; kind: string; isBrand: boolean } | Refusal {
  const id = findEntryId(query);
  const entry = id ? getEntry(id) : undefined;
  if (!entry) return { ok: false, reason: notInCheckPill };
  return { ok: true, id: entry.id, name: entry.title, kind: entry.kind, isBrand: Boolean(entry.product) };
}

/** What the official sources say for one medicine at one stage, with each source and the review status. */
export function readSafetyNotes(id: string, stage: string) {
  const entry = getEntry(id);
  if (!entry) return { ok: false, reason: notInCheckPill } satisfies Refusal;
  if (!isStageId(stage)) {
    return { ok: false, reason: `Unknown stage. Use one of: ${stageIds.join(", ")}.` } satisfies Refusal;
  }
  return {
    ok: true as const,
    medicine: entry.title,
    stage: stageLabel(stage),
    resultPage: resultPath(entry.id, stage),
    ingredients: entry.ingredients.map((ingredient) => {
      const note = ingredient.notes[stage];
      return {
        name: ingredient.name,
        kind: ingredient.kind,
        reviewStatus: ingredient.clinician_reviewed ? "Reviewed by a clinician" : en.result.reviewTag,
        sourceSays: note ? note.summary : en.result.noSource,
        source: note ? note.source : null,
      };
    }),
  };
}

/** What is printed on a branded product's pack. The NAFDAC number is copied from the pack, not checked. */
export function readPackDetails(id: string) {
  const entry = getEntry(id);
  if (!entry?.product) {
    return { ok: false, reason: "This is not a branded product in CheckPill. Use the medicine's notes instead." } satisfies Refusal;
  }
  const { product } = entry;
  return {
    ok: true as const,
    brand: product.brand,
    country: product.country,
    ingredients: entry.ingredients.map((ingredient) => ingredient.name),
    strength: product.strength ?? null,
    form: product.form ?? null,
    maker: product.manufacturer ?? null,
    nafdacNumberOnPack: product.registration_number ?? null,
    nafdacNote: product.registration_number ? en.result.regNote : null,
    recordedFrom: product.recorded_from ?? null,
    resultPage: resultPath(entry.id, "adult"),
  };
}
