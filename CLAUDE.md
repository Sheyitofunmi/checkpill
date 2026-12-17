# CLAUDE.md

## Stack

- Next.js (App Router)
- TypeScript in strict mode
- Tailwind CSS v4 (theme lives in `app/globals.css`)
- shadcn/ui for components

## How to work

- Before any big change, state your plan in 5 lines and wait for my go-ahead.
- Work in small steps. One feature at a time.
- Do not touch files I did not mention. If another file must change, ask first.
- Do not add new packages without asking. Say what it is for and what it costs in bundle size.
- If something is unclear, ask. Do not guess.

## Code rules

**TypeScript**
- No `any` types. Use `unknown` and narrow it, or write a proper type.
- No `@ts-ignore` or `@ts-expect-error` to hide a problem. Fix the type.

**Styling**
- Style only with Tailwind classes. No inline styles, no CSS modules.
- Colors, fonts, and spacing come from the theme in `globals.css`.
- No random hex values or arbitrary values like `bg-[#1a2b3c]` or `p-[13px]`.
- If the theme is missing a token, ask before adding one.

**Components**
- Use shadcn/ui first. Build a custom component only if none fits, and say why.
- Use Server Components by default. Add `"use client"` only when the component needs state, effects, or browser APIs.

**Accessibility**
- Every component works with a keyboard: reachable by Tab, usable with Enter/Space, visible focus ring.
- Every component works with screen readers: semantic HTML first, ARIA only when HTML is not enough.
- Every input has a label. Every image has alt text. Every icon-only button has an accessible name.

## Security rules

- No secrets in code. Use environment variables.
- Only variables meant for the browser get the `NEXT_PUBLIC_` prefix. Never put a secret behind it.
- Check and clean all user input on the server. Client checks are for UX only.
- Every private route checks login on the server: pages, layouts, route handlers, and Server Actions.
- Never turn off a security setting to make something work. If one blocks you, stop and tell me.

## Review checklist

Run through this before you say a change is finished:

- [ ] **Accessibility:** keyboard works, focus is visible, labels and alt text are in place.
- [ ] **Security:** no secrets, input is checked on the server, private routes check login.
- [ ] **Mobile layout:** looks right at 375px wide, no sideways scroll, tap targets are big enough.
- [ ] **Unused code:** no dead imports, variables, files, commented-out code, or stray `console.log`.
- [ ] Type check and lint pass with no errors.

## When done

After each change, tell me:

1. **What changed:** the files touched and what each change does.
2. **How to test it:** exact steps or commands.
3. **What could break:** the risks, and what you did not test.
