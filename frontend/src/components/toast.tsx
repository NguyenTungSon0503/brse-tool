import * as React from "react";
import { cn } from "@/lib/utils";

export function useToast() {
  const [toast, setToast] = React.useState("");
  React.useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(id);
  }, [toast]);
  return [toast, setToast] as const;
}

export function Toast({ message, className }: { message: string; className?: string }) {
  return (
    <div aria-live="polite" className={cn("pointer-events-none absolute left-1/2 z-10 w-max max-w-[90%] -translate-x-1/2 rounded-md bg-ink px-3 py-2 text-[13px] text-surface shadow-window transition-opacity", message ? "opacity-100" : "opacity-0", className)}>
      {message}
    </div>
  );
}
