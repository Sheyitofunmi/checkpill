import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Clarity } from "@/components/checkpill/clarity";
import { en } from "@/lib/i18n/en";
import { getItem, isStageId, stageIds, stageLabel, type StageId } from "@/lib/checkpill/data";
import { createMetadata } from "@/lib/metadata";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2";

function readStage(value: string | string[] | undefined): StageId {
  return typeof value === "string" && isStageId(value) ? value : "adult";
}

export async function generateMetadata({ params }: PageProps<"/check/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) return { title: "Not found" };
  return createMetadata({ title: item.name, path: `/check/${item.slug}` });
}

export default async function CheckPage({ params, searchParams }: PageProps<"/check/[slug]">) {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) notFound();

  const stage = readStage((await searchParams).stage);
  const note = item.notes[stage];
  const message = note
    ? `Hello. I checked ${item.name} on CheckPill for: ${stageLabel(stage)}. The source says: ${note.summary} Is it right for me, or is there something else I should take?`
    : `Hello. I checked ${item.name} on CheckPill for: ${stageLabel(stage)}. It has no reviewed information yet. Is it right for me, or is there something else I should take?`;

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
          <p className="text-xs font-semibold tracking-widest text-accent uppercase">{item.kind}</p>
          <h1 className="text-5xl leading-none font-extrabold tracking-tighter">{item.name}</h1>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-hero-muted">{en.result.inside}</p>
          <div className="flex items-center gap-2.5 rounded-xl bg-primary-soft px-3.5 py-3">
            <span aria-hidden="true" className="size-3.5 rounded-full bg-accent" />
            <span className="flex-1 text-base font-semibold">{item.name}</span>
            <span className="text-sm text-hero-muted">{en.result.ingredientCount}</span>
          </div>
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
          {note ? (
            <>
              <p className="text-base leading-relaxed">{note.summary}</p>
              <div className="flex flex-col gap-1 border-t pt-3">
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
              </div>
            </>
          ) : (
            <p className="text-base leading-relaxed">{en.result.noSource}</p>
          )}
        </section>

        <nav aria-labelledby="journey-title" className="flex flex-col gap-2">
          <h2 id="journey-title" className="font-sans text-sm font-semibold tracking-normal text-muted-foreground">
            {en.result.journey}
          </h2>
          <ul className="grid grid-cols-3 gap-1.5">
            {stageIds.map((id) => (
              <li key={id}>
                <Link
                  href={`/check/${item.slug}?stage=${id}`}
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
