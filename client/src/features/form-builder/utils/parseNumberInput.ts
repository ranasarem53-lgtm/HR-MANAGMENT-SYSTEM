/**
 * Parse a raw UI number input into a value the Zod schema can judge.
 *
 * Contract:
 *  - '' or whitespace-only  -> undefined  (lets optional schemas pass)
 *  - a finite numeric text  -> number     (Number.isFinite guard)
 *  - anything else          -> the original string, so Zod reports a
 *     type error instead of the schema ever seeing NaN.
 *
 * Pure: no React, no schema knowledge.
 */
export function parseNumberInput(raw: string): number | string | undefined {
  if (raw.trim() === '') {
    return undefined;
  }

  const parsed = Number(raw);
  if (Number.isFinite(parsed)) {
    return parsed;
  }

  return raw;
}
