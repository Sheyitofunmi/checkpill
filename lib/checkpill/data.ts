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
  id: z.string().regex(/^[a-z0-9-]+$/),
  brand: z.string().min(1),
  country: z.string().length(2),
  ingredient_ids: z.array(z.string()).min(1),
  strength: z.string().optional(),
  manufacturer: z.string().optional(),
  form: z.string().optional(),
  /** As printed on the pack. Not checked against the NAFDAC register. */
  registration_number: z.string().optional(),
  recorded_from: z.string().optional(),
});

const datasetSchema = z.object({
  version: z.string(),
  ingredients: z.array(ingredientSchema),
  products: z.array(productSchema),
});

// The open dataset lives in data/checkpill-dataset.json. A bad edit fails the build here, not in front of a user.
const parsed = datasetSchema.parse(dataset);

export type Item = z.infer<typeof ingredientSchema>;
export type Product = z.infer<typeof productSchema>;

const items: Item[] = parsed.ingredients;
const products: Product[] = parsed.products;

/** What a result page shows: one ingredient, or a branded product with every ingredient in it. */
export type Entry = { id: string; title: string; kind: string; ingredients: Item[]; product?: Product };

function getItem(id: string): Item | undefined {
  return items.find((item) => item.id === id);
}

export function getEntry(id: string): Entry | undefined {
  const product = products.find((entry) => entry.id === id);
  if (product) {
    const ingredients = product.ingredient_ids.flatMap((ingredientId) => getItem(ingredientId) ?? []);
    const first = ingredients[0];
    if (!first) return undefined;
    return { id: product.id, title: product.brand, kind: first.kind, ingredients, product };
  }
  const item = getItem(id);
  return item ? { id: item.id, title: item.name, kind: item.kind, ingredients: [item] } : undefined;
}

/** True once the clinical advisor has signed off every ingredient in the entry. */
export function isReviewed(entry: Entry): boolean {
  return entry.ingredients.every((ingredient) => ingredient.clinician_reviewed);
}

/** Result pages search engines may list: only entries the advisor has signed off. */
export function reviewedEntryIds(): string[] {
  return [...products.map((product) => product.id), ...items.map((item) => item.id)].filter((id) => {
    const entry = getEntry(id);
    return entry !== undefined && isReviewed(entry);
  });
}

/** Cards on the home page, with the stage each one opens on. */
export const examples: { id: string; text: string; stage: StageId }[] = [
  { id: "ibuprofen", text: "Ibuprofen in trimester 3", stage: "trimester_3" },
  { id: "moko-mist-pot-cit", text: "Moko Mist. Pot. Cit.", stage: "trimester_2" },
  { id: "paracetamol", text: "Paracetamol while breastfeeding", stage: "breastfeeding" },
  { id: "ciprofaith-500", text: "Ciprofaith 500", stage: "breastfeeding" },
  { id: "folic-acid", text: "Folic acid in trimester 1", stage: "trimester_1" },
  { id: "retinol", text: "A retinol face cream", stage: "trimester_1" },
];

/** Names offered as suggestions in the search box. */
export const searchNames: string[] = [...products.map((entry) => entry.brand), ...items.map((item) => item.name)];

const simplify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Finds the page for what someone typed: a brand first, then an ingredient name or alias. */
export function findEntryId(query: string): string | undefined {
  const text = simplify(query);
  if (!text) return undefined;
  const product = products.find((entry) => {
    const brand = simplify(entry.brand);
    return text.includes(brand) || (text.length >= 4 && brand.startsWith(text));
  });
  if (product) return product.id;
  return items.find((item) => item.id === text || item.aliases.some((alias) => alias === text || text.includes(alias)))
    ?.id;
}
