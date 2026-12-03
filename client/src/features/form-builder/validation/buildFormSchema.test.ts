import { describe, expect, it } from 'vitest';
import { buildFormSchema, issuesByField } from './buildFormSchema';
import { getFieldKey } from '../utils/getFieldKey';
import { getDefaultValues } from '../utils/getDefaultValues';
import { sampleForm } from '../fixtures/sampleForm';
import type { FieldDefinition, FormDefinition } from '../types/field';

function formWith(fields: FieldDefinition[], title = 'F'): FormDefinition {
  return {
    id: 'form-1',
    title,
    fields,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    schemaVersion: 1,
  };
}

const validSampleData: Record<string, unknown> = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  age: 30,
  message: '',
  'f-topic': 'support',
  newsletter: true,
};

describe('buildFormSchema', () => {
  it('accepts valid data for sampleForm under the correct keys', () => {
    const schema = buildFormSchema(sampleForm);
    const result = schema.safeParse(validSampleData);
    expect(result.success).toBe(true);
  });

  it('reports missing/invalid data under the right keys (name or id)', () => {
    const schema = buildFormSchema(sampleForm);
    const result = schema.safeParse({
      fullName: 'A', // too short (min 2)
      email: 'nope', // bad email
      'f-topic': 'unknown', // not an option value
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const byField = issuesByField(result.error);
      // keyed by name when present
      expect(byField.has('email')).toBe(true);
      expect(byField.has('fullName')).toBe(true);
      // keyed by id because the select field has no name
      expect(byField.has('f-topic')).toBe(true);
      // newsletter missing entirely -> required checkbox fails
      expect(byField.has('newsletter')).toBe(true);
    }
  });

  it('throws a clear error on duplicate keys', () => {
    const fields: FieldDefinition[] = [
      { id: 'a', type: 'text', label: 'A', name: 'same' },
      { id: 'b', type: 'text', label: 'B', name: 'same' },
    ];
    expect(() => buildFormSchema(formWith(fields, 'Dup'))).toThrowError(/duplicate/i);
  });

  it('every sampleForm field has a shape entry keyed by getFieldKey', () => {
    const schema = buildFormSchema(sampleForm);
    for (const field of sampleForm.fields) {
      expect(Object.hasOwn(schema.shape, getFieldKey(field))).toBe(true);
    }
    // The shape has exactly one entry per field (no extras, no collisions).
    expect(Object.keys(schema.shape).length).toBe(sampleForm.fields.length);
  });

  it('the field without a name is keyed by its id (found programmatically)', () => {
    const schema = buildFormSchema(sampleForm);
    const unnamed = sampleForm.fields.find((field) => field.name === undefined);
    expect(unnamed).toBeDefined();
    if (!unnamed) throw new Error('sampleForm must contain a field without a name');
    expect(Object.hasOwn(schema.shape, unnamed.id)).toBe(true);
  });

  it('getDefaultValues(sampleForm) optional fields pass validation; empty required ones fail', () => {
    const schema = buildFormSchema(sampleForm);
    const defaults = getDefaultValues(sampleForm);

    // Optional fields (message, f_topic) pass as-is.
    expect(schema.shape.message.safeParse(defaults.message).success).toBe(true);
    expect(schema.shape['f-topic'].safeParse(defaults['f-topic']).success).toBe(true);

    // Required fields left at their default fail as expected.
    expect(schema.shape.fullName.safeParse(defaults.fullName).success).toBe(false);
    expect(schema.shape.email.safeParse(defaults.email).success).toBe(false);
    expect(schema.shape.newsletter.safeParse(defaults.newsletter).success).toBe(false);
  });
});
