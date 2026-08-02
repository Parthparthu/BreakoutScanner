import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility to merge tailwind classes gracefully, preventing style conflicts.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
