import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const inputVariants = cva("w-full bg-transparent text-ink focus-visible:outline-hidden disabled:opacity-50", {
  variants: {
    variant: {
      default: "h-9 rounded-md border bg-surface px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-shu",
      command: "h-14 px-5 text-[17px]",
    },
  },
  defaultVariants: { variant: "default" },
});

function Input({ className, variant, ...props }: React.ComponentProps<"input"> & VariantProps<typeof inputVariants>) {
  return <input data-slot="input" className={cn(inputVariants({ variant }), className)} {...props} />;
}

export { Input };
