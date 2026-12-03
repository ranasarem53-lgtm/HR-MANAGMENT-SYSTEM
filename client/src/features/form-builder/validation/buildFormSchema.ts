/**
 * Build the complete Zod validation schema for a form.
 */
import { z } from 'zod';
import type { FormDefinition } from '../types/field';
import { getFieldKey } from '../utils/getFieldKey';
import { buildFieldSchema } from './buildFieldSchema';

export function buildFormSchema(form: FormDefinition) {
  const shape: Record<string, z.ZodType> = {};

  for (const field of form.fields) {
    const key = getFieldKey(field);
      if (key in shape) {
      throw new Error(
        `Duplicate field key: "${key}" is used by more than one field`,
      );
    }

    shape[key] = buildFieldSchema(field);
  }

  return z.object(shape);
}

export function issuesByField(
  error: z.ZodError,
): Map<string, string[]> {
  const result = new Map<string, string[]>();

  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '');

    if (!key) continue;

    const messages = result.get(key) ?? [];
    messages.push(issue.message);
    result.set(key, messages);
  }

  return result;
}