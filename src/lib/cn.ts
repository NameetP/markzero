// Lightweight class merger — no clsx/tailwind-merge dep needed for this scope.
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
