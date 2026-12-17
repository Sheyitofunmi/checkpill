import { en } from "@/lib/i18n/en";

/**
 * The CheckPill wordmark. A custom component because the logo is drawn, not typed:
 * the "c" is an open ring with a capsule tip and the dot of the "i" is a small capsule.
 */
export function Logo() {
  return (
    <span role="img" aria-label={en.brand} className="inline-flex -skew-x-10 items-baseline font-heading text-3xl leading-none tracking-tighter">
      <svg aria-hidden="true" viewBox="0 0 17 17" className="mr-px size-4.25 overflow-visible">
        <path d="M12.7 4.5 A5.6 5.6 0 1 0 12.7 12.5" fill="none" stroke="currentColor" strokeWidth="4.8" strokeLinecap="round" />
        <circle cx="12.7" cy="4.5" r="2.4" className="fill-accent" />
      </svg>
      <span className="font-extrabold">heck</span>
      <span className="font-semibold">p</span>
      <svg aria-hidden="true" viewBox="0 0 12 24" className="-mx-0.5 h-6 w-3 overflow-visible">
        <g className="origin-box-center animate-logo-dot motion-reduce:animate-none">
          <g transform="rotate(-32 6 4.6)">
            <path d="M6 2 H2.9 A2.6 2.6 0 0 0 2.9 7.2 H6 Z" className="fill-accent" />
            <path d="M6 2 H9.1 A2.6 2.6 0 0 1 9.1 7.2 H6 Z" className="fill-mint" />
          </g>
        </g>
        <rect x="3.2" y="10" width="5.6" height="14" rx="1" fill="currentColor" />
      </svg>
      <span className="font-semibold">ll</span>
    </span>
  );
}
