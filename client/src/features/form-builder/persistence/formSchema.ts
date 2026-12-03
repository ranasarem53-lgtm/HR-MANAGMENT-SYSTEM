/**
 * Zod schema describing a persistable FormDefinition.
 *
 * Pure data -> schema mapping, no React. Fields and the form itself are
 * strict objects: unknown properties are rejected so a drifted fixture or
 * hand-written JSON fails loudly instead of silently dropping keys.
 */
import { z } from 'zod';
import { getFieldKey } from '../utils/getFieldKey';

/** Non-empty text (no ISO-format enforcement on timestamps). */
const nonEmptyText = z.string().min(1);

/** Shared, strict base for every field variant. */
const baseFieldShape = {
  id: nonEmptyText,
  label: nonEmptyText,
  description: z.string().optional(),
  name: z.string().min(1).optional(),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  readOnly: z.boolean().optional(),
};

const textFieldSchema = z.strictObject({
  ...baseFieldShape,
  type: z.literal('text'),
  inputMode: z.enum(['text', 'search', 'tel', 'url', 'password']).optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  pattern: z.string().optional(),
});

const emailFieldSchema = z.strictObject({
  ...baseFieldShape,
  type: z.literal('email'),
  inputMode: z.enum(['text', 'search', 'tel', 'url', 'email']).optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
  allowedDomains: z.array(z.string()).optional(),
});

const numberFieldSchema = z.strictObject({
  ...baseFieldShape,
  type: z.literal('number'),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  integerOnly: z.boolean().optional(),
});

const textareaFieldSchema = z.strictObject({
  ...baseFieldShape,
  type: z.literal('textarea'),
  rows: z.number().optional(),
  minLength: z.number().optional(),
  maxLength: z.number().optional(),
});

const selectOptionSchema = z.strictObject({
  value: z.string(),
  label: nonEmptyText,
  disabled: z.boolean().optional(),
});

const selectFieldSchema = z.strictObject({
  ...baseFieldShape,
  type: z.literal('select'),
  options: z.array(selectOptionSchema),
  allowEmpty: z.boolean().optional(),
});

const checkboxFieldSchema = z.strictObject({
  ...baseFieldShape,
  type: z.literal('checkbox'),
  checkedValue: z.string().optional(),
});

const fieldSchema = z.discriminatedUnion('type', [
  textFieldSchema,
  emailFieldSchema,
  numberFieldSchema,
  textareaFieldSchema,
  selectFieldSchema,
  checkboxFieldSchema,
]);

/** Cross-field invariants (duplicate ids, duplicate keys, duplicate option values). */
const formObjectSchema = z
  .strictObject({
    id: nonEmptyText,
    title: nonEmptyText,
    description: z.string().optional(),
    fields: z.array(fieldSchema),
    createdAt: nonEmptyText,
    updatedAt: nonEmptyText,
    schemaVersion: z.literal(1),
  })
  .superRefine((form, ctx) => {
    const seenIds = new Set<string>();
    const seenKeys = new Set<string>();

    for (const field of form.fields) {
      if (seenIds.has(field.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['fields'],
          message: 'Duplicate field id: ' + field.id,
        });
      }
      seenIds.add(field.id);

      const key = getFieldKey(field);
      if (seenKeys.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['fields'],
          message: 'Duplicate field key: ' + key,
        });
      }
      seenKeys.add(key);

      if (field.type === 'select') {
        const seenValues = new Set<string>();
        for (const option of field.options) {
          if (seenValues.has(option.value)) {
            ctx.addIssue({
              code: 'custom',
              path: ['fields'],
              message:
                'Duplicate option value "' + option.value + '" in select field: ' + field.id,
            });
          }
          seenValues.add(option.value);
        }
      }
    }
  });

export const formDefinitionSchema = formObjectSchema;

