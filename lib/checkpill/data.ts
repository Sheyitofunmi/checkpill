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

type Source = { label: string; url: string };

/** Plain-language note taken from one named public source. Shown only with its source. */
type StageNote = { summary: string; source: Source };

export type Item = {
  slug: string;
  name: string;
  /** Other names people type, lower case. */
  aliases: string[];
  kind: string;
  /** Short line for the example cards on the home page. */
  example: string;
  /** False until the clinical advisor signs the entry off. No colour band shows before that. */
  clinicianReviewed: boolean;
  notes: Partial<Record<StageId, StageNote>>;
};

const lactmed: Source = {
  label: "NIH LactMed, Drugs and Lactation Database",
  url: "https://www.ncbi.nlm.nih.gov/books/NBK501922/",
};

const fdaNsaid: Source = {
  label: "FDA Drug Safety Communication on NSAIDs in pregnancy, October 2020",
  url: "https://www.fda.gov/drugs/drug-safety-and-availability/fda-recommends-avoiding-use-nsaids-pregnancy-20-weeks-or-later-because-they-can-result-low-amniotic",
};

const cdcFolic: Source = {
  label: "US CDC, About Folic Acid",
  url: "https://www.cdc.gov/folic-acid/about/index.html",
};

const nsaidNote: StageNote = {
  summary:
    "The US FDA advises avoiding NSAIDs such as ibuprofen from about 20 weeks of pregnancy unless a health professional recommends them, because of a rare risk to the baby's kidneys and low amniotic fluid. From about 30 weeks they can also affect a blood vessel in the baby's heart.",
  source: fdaNsaid,
};

/** Demo set for the first prototype. None of these entries has been clinically reviewed yet. */
export const items: Item[] = [
  {
    slug: "ibuprofen",
    name: "Ibuprofen",
    aliases: ["ibuprofen", "brufen", "advil", "nurofen"],
    kind: "Painkiller · NSAID",
    example: "Ibuprofen in trimester 3",
    clinicianReviewed: false,
    notes: {
      trimester_2: nsaidNote,
      trimester_3: nsaidNote,
      breastfeeding: {
        summary:
          "LactMed describes ibuprofen as a preferred painkiller for nursing mothers, because very little of it passes into breast milk and it clears from the body quickly.",
        source: lactmed,
      },
    },
  },
  {
    slug: "paracetamol",
    name: "Paracetamol",
    aliases: ["paracetamol", "acetaminophen", "panadol", "pcm"],
    kind: "Painkiller · fever medicine",
    example: "Paracetamol while breastfeeding",
    clinicianReviewed: false,
    notes: {
      breastfeeding: {
        summary:
          "LactMed describes paracetamol (acetaminophen) as a good choice for pain and fever in nursing mothers. The amount in breast milk is much less than the doses usually given to babies.",
        source: lactmed,
      },
    },
  },
  {
    slug: "amoxicillin",
    name: "Amoxicillin",
    aliases: ["amoxicillin", "amoxil", "amoxycillin"],
    kind: "Antibiotic · penicillin",
    example: "Amoxicillin while breastfeeding",
    clinicianReviewed: false,
    notes: {
      breastfeeding: {
        summary:
          "LactMed says amoxicillin reaches breast milk in low levels that are not expected to harm a breastfed baby. Now and then a rash, diarrhoea or thrush has been reported in the baby.",
        source: lactmed,
      },
    },
  },
  {
    slug: "folic-acid",
    name: "Folic acid",
    aliases: ["folic acid", "folate", "folic"],
    kind: "Supplement · B vitamin",
    example: "Folic acid in trimester 1",
    clinicianReviewed: false,
    notes: {
      trimester_1: {
        summary:
          "The US CDC recommends folic acid before pregnancy and in early pregnancy, because it helps prevent serious birth defects of the baby's brain and spine.",
        source: cdcFolic,
      },
    },
  },
  {
    slug: "retinol",
    name: "Retinol",
    aliases: ["retinol", "retinol cream", "vitamin a cream", "retinoid"],
    kind: "Skincare · vitamin A",
    example: "A retinol face cream",
    clinicianReviewed: false,
    notes: {},
  },
];

export function findItem(query: string): Item | undefined {
  const text = query.trim().toLowerCase();
  if (!text) return undefined;
  return items.find(
    (item) => item.slug === text || item.aliases.some((alias) => alias === text || text.includes(alias)),
  );
}

export function getItem(slug: string): Item | undefined {
  return items.find((item) => item.slug === slug);
}
