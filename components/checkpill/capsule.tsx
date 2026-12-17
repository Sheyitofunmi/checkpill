/** Decorative capsule that opens into its ingredients. Custom because it is an illustration. */
export function Capsule() {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 130" className="h-32 w-36 shrink-0">
      <circle cx="78" cy="70" r="9" className="origin-box-center animate-pop fill-accent delay-1000 motion-reduce:animate-none" />
      <circle cx="98" cy="52" r="7" className="origin-box-center animate-pop fill-primary-foreground delay-1000 motion-reduce:animate-none" />
      <circle cx="104" cy="76" r="5" className="origin-box-center animate-pop fill-mint delay-1000 motion-reduce:animate-none" />
      <path d="M90 30 H62 A30 30 0 0 0 62 90 H90 Z" className="animate-capsule-left fill-accent motion-reduce:animate-none" />
      <path d="M90 30 H118 A30 30 0 0 1 118 90 H90 Z" className="animate-capsule-right fill-primary-foreground motion-reduce:animate-none" />
    </svg>
  );
}
