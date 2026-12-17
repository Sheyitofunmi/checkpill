import { Ask } from "@/components/checkpill/ask";
import { Capsule } from "@/components/checkpill/capsule";
import { Checker } from "@/components/checkpill/checker";
import { Logo } from "@/components/checkpill/logo";
import { en } from "@/lib/i18n/en";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({ path: "/" });

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
      <header className="flex flex-col gap-3.5 rounded-b-4xl bg-primary px-gutter pt-6 pb-7 text-primary-foreground">
        <Logo />
        <div className="flex items-end justify-between gap-2">
          <h1 className="text-5xl leading-none font-extrabold tracking-tighter">
            {en.hero.titleStart} <span className="text-accent">{en.hero.titleEnd}</span>
          </h1>
          <Capsule />
        </div>
        <p className="text-base text-hero-muted">{en.hero.body}</p>
      </header>
      <div className="flex flex-1 flex-col gap-6 px-gutter pt-6 pb-6">
        <Checker />
        <Ask />
        <p className="mt-auto text-xs text-muted-foreground">{en.disclaimer}</p>
      </div>
    </div>
  );
}
