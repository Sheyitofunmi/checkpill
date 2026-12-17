/** Every piece of interface text lives here, so other languages can be added as sibling files. */
export const en = {
  brand: "checkpill",
  skip: "Skip to content",
  hero: {
    titleStart: "Can I take",
    titleEnd: "this?",
    body: "See what is inside any medicine, and what official sources say for your stage of pregnancy or breastfeeding.",
  },
  stage: {
    legend: "Who is taking it?",
    adult: { label: "Adult", hint: "Everyday use" },
    child: { label: "Child", hint: "Babies and kids" },
    breastfeeding: { label: "Breastfeeding", hint: "Nursing a baby" },
    trimester_1: { label: "Trimester 1", hint: "Weeks 1-13" },
    trimester_2: { label: "Trimester 2", hint: "Weeks 14-27" },
    trimester_3: { label: "Trimester 3", hint: "Weeks 28+" },
  },
  search: {
    label: "Medicine, supplement or skincare",
    placeholder: "e.g. ibuprofen",
    submit: "Check",
    scan: "Snap the pack · coming soon",
    notFound: "That one is not in CheckPill yet. This early version knows five items. Try one below.",
  },
  examples: { title: "Try one" },
  disclaimer:
    "For education. CheckPill does not diagnose or give doses. Always confirm with your pharmacist or doctor.",
  result: {
    back: "New check",
    inside: "What is inside",
    ingredientCount: "1 of 1 active ingredient",
    reviewTag: "Awaiting clinical review",
    reviewTitle: "No safety band yet. Ask your pharmacist.",
    reviewBody: "A clinician has not signed off this entry. The official source text is below.",
    sourceHeading: "What the official source says",
    sourceLabel: "Official source",
    noSource:
      "No official source text has been added for this stage yet. Please ask your pharmacist or doctor.",
    journey: "Same medicine, other stages",
    here: "You are here",
    inReview: "In review",
    askTitle: "Ask your pharmacist",
    send: "Send on WhatsApp",
    clearer: "Clearer than the leaflet?",
    yes: "Yes",
    no: "No",
    thanks: "Thank you. Your answer is not saved yet in this early version.",
    disclaimer:
      "For education only. No diagnosis, no dosing. Do not stop a prescribed medicine without speaking to your doctor.",
  },
} as const;
