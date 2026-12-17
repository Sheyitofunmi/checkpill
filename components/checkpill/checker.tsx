"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { en } from "@/lib/i18n/en";
import { findItem, items, stageIds, type StageId } from "@/lib/checkpill/data";

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const exampleStages: Record<string, StageId> = {
  ibuprofen: "trimester_3",
  paracetamol: "breastfeeding",
  amoxicillin: "breastfeeding",
  "folic-acid": "trimester_1",
  retinol: "trimester_1",
};

const exampleStyles = [
  "bg-primary text-primary-foreground",
  "bg-accent text-accent-foreground",
  "border-2 border-primary bg-card text-card-foreground",
];

/** Stage picker, search box and example cards. Client side because it holds the picked stage. */
export function Checker() {
  const router = useRouter();
  const [stage, setStage] = useState<StageId>("trimester_3");
  const [query, setQuery] = useState("");
  const [missing, setMissing] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const item = findItem(query);
    if (!item) {
      setMissing(true);
      return;
    }
    router.push(`/check/${item.slug}?stage=${stage}`);
  }

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold text-muted-foreground">{en.stage.legend}</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {stageIds.map((id) => (
            <label
              key={id}
              className={`flex h-15 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring ${
                stage === id ? "bg-primary text-accent" : "bg-secondary text-secondary-foreground hover:bg-border"
              }`}
            >
              <input
                type="radio"
                name="stage"
                value={id}
                checked={stage === id}
                onChange={() => setStage(id)}
                className="sr-only"
              />
              <span className="font-heading text-sm font-extrabold">{en.stage[id].label}</span>
              <span className="text-xs font-medium">{en.stage[id].hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <form onSubmit={onSubmit} className="flex flex-col gap-2.5" noValidate>
        <label htmlFor="medicine" className="text-sm font-semibold text-muted-foreground">
          {en.search.label}
        </label>
        <div className="flex gap-2 rounded-2xl border-2 border-primary bg-card p-1.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
          <input
            id="medicine"
            type="text"
            autoComplete="off"
            list="medicine-list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setMissing(false);
            }}
            placeholder={en.search.placeholder}
            aria-describedby={missing ? "medicine-missing" : undefined}
            className="h-12 min-w-0 flex-1 bg-transparent px-3 text-lg font-medium outline-none placeholder:text-muted-foreground"
          />
          <datalist id="medicine-list">
            {items.map((item) => (
              <option key={item.slug} value={item.name} />
            ))}
          </datalist>
          <button
            type="submit"
            className={`h-12 rounded-xl bg-primary px-6 text-base font-semibold text-accent transition-transform active:translate-y-px ${focusRing}`}
          >
            {en.search.submit}
          </button>
        </div>
        {missing ? (
          <p id="medicine-missing" role="status" className="text-sm font-medium text-destructive">
            {en.search.notFound}
          </p>
        ) : null}
        <p className="flex h-12 items-center justify-center rounded-xl border border-dashed border-input text-sm font-medium text-muted-foreground">
          {en.search.scan}
        </p>
      </form>

      <section aria-labelledby="examples-title" className="flex flex-col gap-2.5">
        <h2 id="examples-title" className="font-sans text-sm font-semibold tracking-normal text-muted-foreground">
          {en.examples.title}
        </h2>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {items.map((item, index) => (
            <li key={item.slug}>
              <Link
                href={`/check/${item.slug}?stage=${exampleStages[item.slug] ?? stage}`}
                className={`flex h-32 flex-col justify-between rounded-2xl p-3.5 transition-transform hover:-translate-y-0.5 ${exampleStyles[index % exampleStyles.length]} ${focusRing}`}
              >
                <span className="text-xs font-semibold tracking-wide uppercase">{item.kind.split(" · ")[0]}</span>
                <span className="font-heading text-lg leading-tight font-extrabold">{item.example}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
