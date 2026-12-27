import { z } from "zod";

export const groupName = z.string().trim()
  .min(1, "Enter a group name.")
  .max(60, "Use at most 60 characters.")
  .refine((name) => !name.includes("\0"), "Enter a valid group name.");

export const duplicateGroup = "A group with that name already exists.";

export function groupExists(rows: { id: string; name: string }[], name: string, except?: string) {
  const folded = name.toLowerCase();
  return rows.some((g) => g.id !== except && g.name.trim().toLowerCase() === folded);
}
