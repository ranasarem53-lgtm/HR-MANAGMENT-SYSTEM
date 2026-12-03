import { describe, expect, it } from 'vitest';
import { createField } from '../factories/createField';
import type { FieldDefinition, FormDefinition } from '../types/field';
import { formDefinitionReducer } from './formDefinitionReducer';

const now = '2026-01-01T00:00:00.000Z';

function formOf(fields: FieldDefinition[]): FormDefinition {
  return {
    id: 'form-1',
    title: 'Form',
    fields,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

const a = createField('text', { label: 'A' }, () => 'a');
const b = createField('email', { label: 'B' }, () => 'b');
const c = createField('number', { label: 'C' }, () => 'c');
const d = createField('textarea', { label: 'D' }, () => 'd');

function ids(form: FormDefinition): string[] {
  return form.fields.map((f) => f.id);
}

describe('reorderField action', () => {
  it('moving a field forward past overId produces the reordered list', () => {
    const next = formDefinitionReducer(formOf([a, b, c, d]), {
      type: 'reorderField',
      id: 'a',
      overId: 'c',
    });
    expect(ids(next)).toEqual(['b', 'c', 'a', 'd']);
  });

  it('moving a field backward past overId produces the reordered list', () => {
    const next = formDefinitionReducer(formOf([a, b, c, d]), {
      type: 'reorderField',
      id: 'd',
      overId: 'b',
    });
    expect(ids(next)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('dropping on itself returns the same state object', () => {
    const state = formOf([a, b, c]);
    expect(
      formDefinitionReducer(state, { type: 'reorderField', id: 'b', overId: 'b' }),
    ).toBe(state);
  });

  it('an unknown id or overId returns the same state object', () => {
    const state = formOf([a, b, c]);
    expect(
      formDefinitionReducer(state, { type: 'reorderField', id: 'zzz', overId: 'a' }),
    ).toBe(state);
    expect(
      formDefinitionReducer(state, { type: 'reorderField', id: 'a', overId: 'zzz' }),
    ).toBe(state);
  });

  it('never mutates the previous state', () => {
    const state = formOf([a, b, c, d]);
    const snapshot = JSON.stringify(state);
    formDefinitionReducer(state, { type: 'reorderField', id: 'a', overId: 'c' });
    formDefinitionReducer(state, { type: 'reorderField', id: 'd', overId: 'b' });
    expect(JSON.stringify(state)).toBe(snapshot);
  });
});
