type ClassValue = string | undefined | null | false;

/** Merge class names (shadcn-style; no extra dependencies). */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}