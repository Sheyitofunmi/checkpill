import * as React from "react";
import { cn } from "cn";

import { fieldVariants, type FieldVariantProps } from "@/components/ui/field-styles";

function Input({
  className,
  type,
  fieldSize,
  ...props
}: React.ComponentProps<"input"> & FieldVariantProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldVariants({ fieldSize }),
        "file:mr-3 file:h-full file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
