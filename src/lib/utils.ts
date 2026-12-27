import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Pass defaults first so callers can override conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
