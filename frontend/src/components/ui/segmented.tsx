import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

/** 2–4 lựa chọn loại trừ nhau. */
export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <RadioGroup value={value} onValueChange={(v) => onChange(v as T)} orientation="horizontal" aria-label={label} className="inline-flex shrink-0 gap-0 rounded-md bg-sunken p-0.5">
      {options.map((o) => (
        <RadioGroupItem key={o.value} value={o.value} className="whitespace-nowrap rounded-sm px-3 py-1 text-[13px] font-medium text-ink-muted hover:text-ink data-[state=checked]:bg-surface data-[state=checked]:text-ink data-[state=checked]:shadow-raise">
          {o.label}
        </RadioGroupItem>
      ))}
    </RadioGroup>
  );
}
