# CheckPill

Check a medicine before you take it. Pick who is taking it (Adult, Child, Breastfeeding, Trimester 1, 2 or 3), type a medicine, and see what is inside and what official public sources say for that stage.

This is the first prototype (Layer 1): two screens on a small open dataset. Live at https://checkpill.vercel.app

The dataset, its review rules and how to contribute are in [`data/`](data/README.md).

## Safety rules the code follows

- No entry shows a colour band until a clinician has reviewed it. Today every entry is unreviewed, so every result says "Awaiting clinical review".
- Every note names its public source and links to it.
- Where no source text has been added, the result says so. It never guesses.
- Education only: no diagnosis, no dosing.

## Run it

```bash
pnpm install
pnpm dev
```

## Where things are

- `data/checkpill-dataset.json`: the open dataset. `data/README.md` explains it.
- `lib/checkpill/data.ts`: loads the dataset and checks its shape on every build.
- `lib/i18n/en.ts`: all interface text, ready for more languages.
- `components/checkpill/`: logo, capsule illustration, checker and clarity question.
- `app/page.tsx` and `app/check/[slug]/page.tsx`: the two screens.
- `app/globals.css`: theme tokens and motion.

Built on Seyi's Next.js starter. See `DEPLOY.md` to put it on Vercel.

## Licence

Code: MIT (`LICENSE`). Dataset in `data/`: CC BY 4.0 (`data/LICENSE.md`).
