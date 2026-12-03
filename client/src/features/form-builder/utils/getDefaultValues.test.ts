import { describe, expect, it } from 'vitest';
import { getDefaultValues } from './getDefaultValues';
import type { FieldDefinition, FormDefinition } from '../types/field';

function formWith(fields: FieldDefinition[]): FormDefinition {
  return {
    id: 'form-1',
    title: 'Test form',
    fields,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    schemaVersion: 1,
  };
}

describe('getDefaultValues', () => {
  it('returns the expected default for all six field types at once', () => {
    const form = formWith([
      { id: 'a', label: 'A', type: 'text' },
      { id: 'b', label: 'B', type: 'email' },
      { id: 'c', label: 'C', type: 'textarea' },
      { id: 'd', label: 'D', type: 'select', options: [] },
      { id: 'e', label: 'E', type: 'checkbox' },
      { id: 'f', label: 'F', type: 'number' },
    ]);

    expect(getDefaultValues(form)).toEqual({
      a: '',
      b: '',
      c: '',
      d: '',
      e: false,
      f: undefined,
    });
  });

  it('prefers an explicit defaultValue when present', () => {
    const form = formWith([
      { id: 'a', label: 'A', type: 'text', defaultValue: 'hello' },
    ] as unknown as FieldDefinition[]);
    expect(getDefaultValues(form)).toEqual({ a: 'hello' });
  });

  it('returns {} for an empty form', () => {
    expect(getDefaultValues(formWith([]))).toEqual({});
  });
});
