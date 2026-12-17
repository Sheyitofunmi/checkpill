import { z } from "zod";

import dataset from "@/data/checkpill-dataset.json";
import { en } from "@/lib/i18n/en";

export const stageIds = [
  "adult",
  "child",
  "breastfeeding",
  "trimester_1",
  "trimester_2",
  "trimester_3",
] as const;

export type StageId = (typeof stageIds)[number];

export function isStageId(value: string): value is StageId {
  return (stageIds as readonly string[]).includes(value);
}

export function stageLabel(stage: StageId): string {
  return en.stage[stage].label;
}

/** Plain-language note taken from one named public source. Shown only with its source. */
const noteSchema = z.object({
  summary: z.string().min(1),
  source: z.object({ label: z.string().min(1), url: z.url() }),
});

const ingredientSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  /** Other names people type, lower case. */
  aliases: z.array(z.string().min(1)),
  kind: z.string().min(1),
  /** False until the clinical advisor signs the entry off. No colour band shows before that. */
  clinician_reviewed: z.boolean(),
  reviewed_by: z.string().nullable(),
  reviewed_at: z.string().nullable(),
  notes: z.partialRecord(z.enum(stageIds), noteSchema),
});

/** A branded product sold in one country, mapped to the ingredients it contains. */
const productSchema = z.object({
  brand: z.string().min(1),
  country: z.string().length(2),
  ingredient_ids: z.array(z.string()).min(1),
  strength: z.string().optional(),
  manufacturer: z.string().optional(),
  form: z.string().optional(),
  registration_number: z.string().optional(),
});

const datasetSchema = z.object({
  version: z.string(),
  ingredients: z.array(ingredientSchema),
  products: z.array(productSchema),
});

// The open dataset lives in data/checkpill-dataset.json. A bad edit fails the build here, not in front of a user.
const parsed = datasetSchema.parse(dataset);

export type Item = z.infer<typeof ingredientSchema>;

export const items: Item[] = parsed.ingredients;

/** Short line for the example cards on the home page, with the stage each one opens on. */
export const examples: { id: string; text: string; stage: StageId }[] = [
  { id: "ibuprofen", text: "Ibuprofen in trimester 3", stage: "trimester_3" },
  { id: "paracetamol", text: "Paracetamol while breastfeeding", stage: "breastfeeding" },
  { id: "amoxicillin", text: "Amoxicillin while breastfeeding", stage: "breastfeeding" },
  { id: "folic-acid", text: "Folic acid in trimester 1", stage: "trimester_1" },
  { id: "retinol", text: "A retinol face cream", stage: "trimester_1" },
];

export function findItem(query: string): Item | undefined {
  const text = query.trim().toLowerCase();
  if (!text) return undefined;
  const product = parsed.products.find((entry) => text.includes(entry.brand.toLowerCase()));
  if (product) return getItem(product.ingredient_ids[0] ?? "");
  return items.find(
    (item) => item.id === text || item.aliases.some((alias) => alias === text || text.includes(alias)),
  );
}

export function getItem(id: string): Item | undefined {
  return items.find((item) => item.id === id);
}
