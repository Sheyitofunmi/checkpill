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

## Ask CheckPill (Open Agentic Web)

CheckPill is also an open agentic website. The "Ask CheckPill" section runs a small agent network in the visitor's browser, with the AI provider and key the visitor picks. CheckPill pays for no AI calls and stores no messages.

- `public/checkpill.hocon`: the agent network (one CheckPill assistant with three read-only tools). Source of truth.
- `public/checkpill.network.json`, `agent-manifest.json`, `links.json`, `agent-mcp.json`, `.well-known/`, `bridge/agent-manifest.json`, `bridge/action-bridge.html`: built from the HOCON and manifest. Do not edit by hand.
- `public/checkpill-reads.js`: the three read-only actions (find a medicine, read safety notes, read pack details). They call `app/api/agent/[action]`, which uses `lib/checkpill/site-actions.ts`.
- `public/site-actions.js` and `public/bridge/bridge-actions.js`: share those reads with this page and with other agent sites.
- `public/site.js` and `components/checkpill/ask.tsx`: mount the assistant.
- `public/runtime/`: the browser runtime, copied unchanged from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0).

Rebuild the network after editing the HOCON or manifest, from a clone of that repo:

```bash
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs public/checkpill.hocon --manifest public/agent-manifest.json
```

Check it with the challenge's conformance check:

```bash
node <agentic-web>/conformance/check_site.mjs https://checkpill.vercel.app/
```
