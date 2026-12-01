import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Khai báo token riêng để twMerge không nhầm font-jp với font-weight, shadow-window với màu bóng.
const twMerge = extendTailwindMerge({ extend: { theme: { font: ["jp"], shadow: ["window", "raise"] } } });

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
