import { describe, expect, it } from 'vitest';
import { buildFieldSchema } from './buildFieldSchema';
import { getDefaultValues } from '../utils/getDefaultValues';
import { sampleForm } from '../fixtures/sampleForm';
import { getFieldKey } from '../utils/getFieldKey';
import type { FieldDefinition } from '../types/field';

/** Safe re-parse helper: any unknown value through the schema. */
function check(schema: { safeParse(v: unknown): { success: boolean } }, value: unknown) {
  return schema.safeParse(value).success;
}

describe('buildFieldSchema', () => {
  it('text: required rejects empty and honors minLength/maxLength', () => {
    const field: FieldDefinition = {
      id: 't', type: 'text', label: 'T', name: 't', required: true, minLength: 2, maxLength: 5,
    };
    const schema = buildFieldSchema(field);
    expect(check(schema, '')).toBe(false);
    expect(check(schema, 'a')).toBe(false);
    expect(check(schema, 'ab')).toBe(true);
    expect(check(schema, 'abcde')).toBe(true);
    expect(check(schema, 'abcdef')).toBe(false);
  });

  it('text: optional accepts empty string', () => {
    const field: FieldDefinition = { id: 't', type: 'text', label: 'T', name: 't', minLength: 3 };
    const schema = buildFieldSchema(field);
    expect(check(schema, '')).toBe(true);
    expect(check(schema, 'ab')).toBe(false);
    expect(check(schema, 'abc')).toBe(true);
  });

  it('textarea: required rejects empty; optional accepts empty', () => {
    const req = buildFieldSchema({
      id: 'ta', type: 'textarea', label: 'TA', name: 'ta', required: true,
    });
    expect(check(req, '')).toBe(false);
    expect(check(req, 'hi')).toBe(true);

    const opt = buildFieldSchema({ id: 'ta', type: 'textarea', label: 'TA', name: 'ta' });
    expect(check(opt, '')).toBe(true);
  });

  it('email: required rejects empty; optional accepts empty but rejects bad format', () => {
    const req = buildFieldSchema({ id: 'e', type: 'email', label: 'E', name: 'e', required: true });
    expect(check(req, '')).toBe(false);
    expect(check(req, 'a@b.co')).toBe(true);

    const opt = buildFieldSchema({ id: 'e', type: 'email', label: 'E', name: 'e' });
    expect(check(opt, '')).toBe(true);
    expect(check(opt, 'not-an-email')).toBe(false);
    expect(check(opt, 'a@b.co')).toBe(true);
  });

  it('number: honors min/max/integerOnly; optional accepts undefined', () => {
    const field: FieldDefinition = {
      id: 'n', type: 'number', label: 'N', name: 'n', min: 1, max: 10, integerOnly: true,
    };
    const schema = buildFieldSchema(field);
    expect(check(schema, 1)).toBe(true);
    expect(check(schema, 10)).toBe(true);
    expect(check(schema, 0)).toBe(false);
    expect(check(schema, 11)).toBe(false);
    expect(check(schema, 1.5)).toBe(false);
    expect(check(schema, undefined)).toBe(true);
  });

  it('number: NaN is not accepted (conversion of UI input is a UI-stage concern)', () => {
    const schema = buildFieldSchema({ id: 'n', type: 'number', label: 'N', name: 'n' });
    expect(check(schema, Number.NaN)).toBe(false);
  });

  it('select: required requires one of the option values', () => {
    const field: FieldDefinition = {
      id: 's', type: 'select', label: 'S', name: 's', required: true,
      options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }],
    };
    const schema = buildFieldSchema(field);
    expect(check(schema, 'a')).toBe(true);
    expect(check(schema, 'b')).toBe(true);
    expect(check(schema, '')).toBe(false);
    expect(check(schema, 'c')).toBe(false);
  });

  it('select: non-required or allowEmpty accepts empty selection', () => {
    const opt = buildFieldSchema({
      id: 's', type: 'select', label: 'S', name: 's',
      options: [{ value: 'a', label: 'A' }],
    });
    expect(check(opt, '')).toBe(true);
    expect(check(opt, 'zzz')).toBe(false);

    const allowEmpty = buildFieldSchema({
      id: 's', type: 'select', label: 'S', name: 's', required: true, allowEmpty: true,
      options: [{ value: 'a', label: 'A' }],
    });
    expect(check(allowEmpty, '')).toBe(true);
  });

  it('checkbox: required means checked (true)', () => {
    const req = buildFieldSchema({ id: 'c', type: 'checkbox', label: 'C', name: 'c', required: true });
    expect(check(req, true)).toBe(true);
    expect(check(req, false)).toBe(false);

    const opt = buildFieldSchema({ id: 'c', type: 'checkbox', label: 'C', name: 'c' });
    expect(check(opt, false)).toBe(true);
  });

  it('checkbox: getDefaultValues default matches the schema type for its required-ness', () => {
    const field = sampleForm.fields.find(
      (f): f is Extract<FieldDefinition, { type: 'checkbox' }> => f.type === 'checkbox',
    );
    expect(field).toBeDefined();
    if (!field) {
      throw new Error('sampleForm must contain a checkbox field');
    }

    const schema = buildFieldSchema(field);
    const defaultValue = getDefaultValues(sampleForm)[getFieldKey(field)];
    // newsletter is required: its schema is z.literal(true), so the
    // default (false) must fail at submit time — that is the intent.
    expect(field.required).toBe(true);
    expect(schema.safeParse(defaultValue).success).toBe(false);
  });
});
