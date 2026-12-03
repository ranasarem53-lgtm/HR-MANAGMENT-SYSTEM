/**
 * Serialize a FormDefinition to JSON text and parse it back safely.
 * parseForm never throws: it returns { ok: false, errors } instead.
 */
import type { z } from 'zod';
import type { FormDefinition } from '../types/field';
import { formDefinitionSchema } from './formSchema';

/** Serialize with two-space indentation. */
export function serializeForm(form: FormDefinition): string {
  return JSON.stringify(form, null, 2);
}

/** Discriminated result of parseForm: either a form or readable errors. */
export type ParseFormResult =
  | { ok: true; form: FormDefinition }
  | { ok: false; errors: string[] };

/** Flatten Zod issues into "path message" strings (paths joined with dots). */
function issuesToErrors(issues: z.core.$ZodIssue[]): string[] {
  return issues.map((issue) => {
    const path = issue.path.map((segment) => String(segment)).join('.');
    return path === '' ? issue.message : path + ' ' + issue.message;
  });
}

/** Parse JSON text into a validated FormDefinition. Never throws. */
export function parseForm(text: string): ParseFormResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown error';
    return { ok: false, errors: ['Invalid JSON: ' + reason] };
  }

  const result = formDefinitionSchema.safeParse(data);
  if (!result.success) {
    return { ok: false, errors: issuesToErrors(result.error.issues) };
  }
  return { ok: true, form: result.data };
}