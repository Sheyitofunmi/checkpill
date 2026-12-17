import { cva, type VariantProps } from "class-variance-authority";

/** Shared look for Input, Textarea and the Select trigger, so they always line up. */
export const fieldVariants = cva(
  "w-full min-w-0 rounded-lg border border-input bg-card text-base text-foreground transition-colors placeholder:text-muted-foreground enabled:hover:border-foreground focus-visible:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:enabled:hover:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:outline-destructive md:text-sm",
  {
    variants: {
      fieldSize: {
        md: "h-11 px-3",
        lg: "h-13 px-4 md:text-base",
      },
    },
    defaultVariants: { fieldSize: "md" },
  },
);

export type FieldVariantProps = VariantProps<typeof fieldVariants>;
