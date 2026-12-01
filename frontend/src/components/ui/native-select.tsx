import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Select gốc của hệ điều hành: giữ hành vi bàn phím của OS trong webview desktop. */
function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <select data-slot="native-select" className="h-9 w-full appearance-none rounded-md border bg-surface pl-3 pr-8 text-sm text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring" {...props} />
      <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
    </span>
  );
}

export { NativeSelect };
