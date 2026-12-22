import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Clarity } from "@/components/checkpill/clarity";
import { en } from "@/lib/i18n/en";
import { getEntry, isReviewed, isStageId, stageIds, stageLabel, type StageId } from "@/lib/checkpill/data";
import { createMetadata } from "@/lib/metadata";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2";

function readStage(value: string | string[] | undefined): StageId {
  return typeof value === "string" && isStageId(value) ? value : "adult";
}

export async function generateMetadata({ params }: PageProps<"/check/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) return { title: "Not found", robots: { index: false, follow: false } };
  // Search engines list a result only after the clinical advisor has signed it off.
  return createMetadata({ title: entry.title, path: `/check/${entry.id}`, noIndex: !isReviewed(entry) });
}

export default async function CheckPage({ params, searchParams }: PageProps<"/check/[slug]">) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();

  const stage = readStage((await searchParams).stage);
  const names = entry.ingredients.map((ingredient) => ingredient.name).join(" and ");
  const said = entry.ingredients.flatMap((ingredient) => ingredient.notes[stage]?.summary ?? []).join(" ");
  const subject = entry.product ? `${entry.title} (${names})` : entry.title;
  const message = said
    ? `Hello. I checked ${subject} on CheckPill for: ${stageLabel(stage)}. The source says: ${said} Is it right for me, or is there something else I should take?`
    : `Hello. I checked ${subject} on CheckPill for: ${stageLabel(stage)}. It has no reviewed information yet. Is it right for me, or is there something else I should take?`;
  const pack = entry.product
    ? [
        [en.result.strength, entry.product.strength],
        [en.result.form, entry.product.form],
        [en.result.maker, entry.product.manufacturer],
        [en.result.regNumber, entry.product.registration_number],
      ].filter((row): row is [string, string] => typeof row[1] === "string")
    : [];

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
      <header className="flex flex-col gap-4 rounded-b-4xl bg-primary px-gutter pt-4 pb-7 text-primary-foreground">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className={`flex h-11 items-center rounded-sm text-sm font-semibold outline-accent ${focusRing}`}>
            <span aria-hidden="true">←&nbsp;</span>
            {en.result.back}
          </Link>
          <p className="rounded-full bg-accent px-3.5 py-2 text-sm font-semibold text-accent-foreground">
            {stageLabel(stage)}
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-semibold tracking-widest text-accent uppercase">{entry.kind}</p>
          <h1 className="text-5xl leading-none font-extrabold tracking-tighter text-balance">{entry.title}</h1>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-hero-muted">{en.result.inside}</p>
          <ul className="flex flex-col gap-1.5">
            {entry.ingredients.map((ingredient) => (
              <li key={ingredient.id} className="flex items-center gap-2.5 rounded-xl bg-primary-soft px-3.5 py-3">
                <span aria-hidden="true" className="size-3.5 shrink-0 rounded-full bg-accent" />
                <span className="flex-1 text-base font-semibold">{ingredient.name}</span>
                <span className="text-sm text-hero-muted">{en.result.activeIngredient}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 px-gutter pt-5 pb-6">
        <section aria-labelledby="band-title" className="flex animate-rise flex-col gap-2 rounded-2xl border-2 border-input bg-review-stripes p-4.5 motion-reduce:animate-none">
          <p className="self-start rounded-lg bg-foreground px-2.5 py-1.5 text-xs font-semibold tracking-wide text-background uppercase">
            {en.result.reviewTag}
          </p>
          <h2 id="band-title" className="text-2xl leading-tight font-extrabold">
            {en.result.reviewTitle}
          </h2>
          <p className="text-sm">{en.result.reviewBody}</p>
        </section>

        <section aria-labelledby="source-title" className="flex animate-rise flex-col gap-3 rounded-2xl bg-card p-4.5 delay-100 motion-reduce:animate-none">
          <h2 id="source-title" className="font-sans text-sm font-semibold tracking-normal text-muted-foreground">
            {en.result.sourceHeading}
          </h2>
          {entry.ingredients.map((ingredient) => {
            const note = ingredient.notes[stage];
            return (
              <div key={ingredient.id} className="flex flex-col gap-2 border-t pt-3 first-of-type:border-t-0 first-of-type:pt-0">
                {entry.ingredients.length > 1 ? (
                  <h3 className="font-heading text-lg font-extrabold">{ingredient.name}</h3>
                ) : null}
                {note ? (
                  <>
                    <p className="text-base leading-relaxed">{note.summary}</p>
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {en.result.sourceLabel}
                    </p>
                    <a
                      href={note.source.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`rounded-sm text-sm font-semibold text-primary underline underline-offset-4 outline-ring ${focusRing}`}
                    >
                      {note.source.label}
                    </a>
                  </>
                ) : (
                  <p className="text-base leading-relaxed">{en.result.noSource}</p>
                )}
              </div>
            );
          })}
        </section>

        {pack.length > 0 ? (
          <section aria-labelledby="pack-title" className="flex flex-col gap-3 rounded-2xl bg-card p-4.5">
            <h2 id="pack-title" className="font-sans text-sm font-semibold tracking-normal text-muted-foreground">
              {en.result.packTitle}
            </h2>
            <dl className="flex flex-col gap-2.5">
              {pack.map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
                  <dd className="text-base">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="border-t pt-3 text-sm text-muted-foreground">{en.result.regNote}</p>
          </section>
        ) : null}

        <nav aria-labelledby="journey-title" className="flex flex-col gap-2">
          <h2 id="journey-title" className="font-sans text-sm font-semibold tracking-normal text-muted-foreground">
            {en.result.journey}
          </h2>
          <ul className="grid grid-cols-3 gap-1.5">
            {stageIds.map((id) => (
              <li key={id}>
                <Link
                  href={`/check/${entry.id}?stage=${id}`}
                  aria-current={id === stage ? "page" : undefined}
                  className={`flex h-15 flex-col items-center justify-center rounded-xl bg-review-stripes px-1 text-center outline-ring aria-[current=page]:border-2 aria-[current=page]:border-primary ${focusRing}`}
                >
                  <span className="font-heading text-sm font-extrabold">{stageLabel(id)}</span>
                  <span className="text-xs font-medium">{id === stage ? en.result.here : en.result.inReview}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="ask-title" className="flex flex-col gap-3 rounded-2xl bg-primary p-4.5 text-primary-foreground">
          <h2 id="ask-title" className="font-sans text-sm font-semibold tracking-normal text-accent">
            {en.result.askTitle}
          </h2>
          <p className="rounded-2xl rounded-tl-sm bg-secondary px-3.5 py-3 text-sm leading-normal text-secondary-foreground">
            {message}
          </p>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noreferrer"
            className={`flex h-13 items-center justify-center rounded-xl bg-accent text-base font-semibold text-accent-foreground outline-accent transition-transform active:translate-y-px ${focusRing}`}
          >
            {en.result.send}
          </a>
        </section>

        <Clarity />
        <p className="mt-auto text-xs text-muted-foreground">{en.result.disclaimer}</p>
      </div>
    </div>
  );
}
