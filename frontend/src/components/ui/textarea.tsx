import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn("min-h-16 w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", className)} {...props} />;
}

export { Textarea };
