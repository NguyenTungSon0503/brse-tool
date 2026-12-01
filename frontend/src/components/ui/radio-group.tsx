import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-2", className)} {...props} />;
}

/** Item không kèm chấm tròn: nơi dùng tự vẽ nội dung (segment, mức văn phong). */
function RadioGroupItem({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn("focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", className)} {...props} />;
}

export { RadioGroup, RadioGroupItem };
