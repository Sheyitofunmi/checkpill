# CheckPill open medicine dataset

`checkpill-dataset.json` is the data behind CheckPill. It maps medicines, supplements and skincare ingredients to what named public health sources say about them at each stage: adult, child, breastfeeding, and each trimester of pregnancy. It will also map Nigerian brand names to those ingredients.

Status today: an early demo set of nine ingredients and four Nigerian products. **No entry has been clinically reviewed yet.** Brand details are copied from pack photos and have not been checked against the NAFDAC register.

## Shape

- `ingredients[]`
  - `id`, `name`, `aliases`, `kind`
  - `clinician_reviewed`, `reviewed_by`, `reviewed_at`
  - `notes`: one optional entry per stage, each with a plain-language `summary` and the `source` (`label` and `url`) it came from
- `products[]`: a branded product in one country
  - `id`, `brand`, `country` (two-letter code, for example `NG`), `ingredient_ids`
  - optional `strength`, `manufacturer`, `form`, `registration_number` (as printed on the pack), `recorded_from`

The app checks the file against this shape on every build (`lib/checkpill/data.ts`), so a broken edit cannot go live.

## Review rules

1. A note is only added with a named public source and a link to it.
2. The summary restates that source in plain language. It adds no advice, no dose and no judgement of its own.
3. Software, including AI, never decides whether something is safe. A risk band can only be set by a clinician, and only on an entry where `clinician_reviewed` is `true`.
4. Until an entry is reviewed, CheckPill shows it as "Awaiting clinical review" with no band.
5. Where no source text exists for a stage, the stage is left out. CheckPill then says so and tells the person to ask a pharmacist. This will be common for local herbal remedies.
6. A brand is only added from what is printed on a real pack: brand name, ingredients, strength, maker and registration number.

## How to contribute

Corrections matter most. If a note misstates its source, or a source has changed, open an issue with the link and the exact wording you would change.

To suggest a Nigerian brand, open an issue with clear photos of the pack (front, ingredients panel, registration number). Please do not include anything that identifies a person.

Pharmacists, midwives and doctors who would like to review entries: open an issue saying so. Reviewers are named on an entry only with their agreement.

## What this is not

It is not medical advice, a dosing guide or a way to tell whether a pack is genuine. It is a reading aid for a conversation with a pharmacist or doctor.
