import { z } from "zod";

export const MAX_POSTGRES_INT = 2_147_483_647;

const UuidSchema = z.string().uuid();

/** Parses a route or query parameter into a valid positive PostgreSQL 32-bit integer ID. */
export function parsePositiveIntId(rawValue: string | null | undefined): number | null {
  if (!rawValue || !/^\d+$/.test(rawValue)) return null;

  const parsed = Number(rawValue);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_POSTGRES_INT) {
    return null;
  }

  return parsed;
}

/** Validates a UUID string before querying PostgreSQL uuid columns. */
export function isValidUuid(value: string | null | undefined): value is string {
  return typeof value === "string" && UuidSchema.safeParse(value).success;
}
