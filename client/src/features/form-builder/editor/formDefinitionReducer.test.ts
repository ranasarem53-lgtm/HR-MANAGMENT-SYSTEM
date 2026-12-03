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

function ids(form: FormDefinition): string[] {
  return form.fields.map((f) => f.id);
}

describe('formDefinitionReducer', () => {
  it('addField appends at the end by default', () => {
    const next = formDefinitionReducer(formOf([a, b]), { type: 'addField', field: c });
    expect(ids(next)).toEqual(['a', 'b', 'c']);
  });

  it('addField inserts at a given index', () => {
    const next = formDefinitionReducer(formOf([a, b]), {
      type: 'addField',
      field: c,
      index: 1,
    });
    expect(ids(next)).toEqual(['a', 'c', 'b']);
  });

  it('addField ignores a field whose id already exists', () => {
    const state = formOf([a, b]);
    const next = formDefinitionReducer(state, { type: 'addField', field: a });
    expect(next).toBe(state);
  });

  it('removeField removes by id', () => {
    const next = formDefinitionReducer(formOf([a, b, c]), { type: 'removeField', id: 'b' });
    expect(ids(next)).toEqual(['a', 'c']);
  });

  it('removeField with an unknown id returns the same state', () => {
    const state = formOf([a, b]);
    expect(formDefinitionReducer(state, { type: 'removeField', id: 'zzz' })).toBe(state);
  });

  it('updateField merges the patch into the field', () => {
    const next = formDefinitionReducer(formOf([a, b]), {
      type: 'updateField',
      id: 'a',
      patch: { label: 'New label', required: true },
    });
    expect(next.fields[0]).toMatchObject({ id: 'a', type: 'text', label: 'New label', required: true });
    expect(next.fields[1]).toBe(b);
  });

  it('updateField can never change id or type', () => {
    const next = formDefinitionReducer(formOf([a]), {
      type: 'updateField',
      id: 'a',
      patch: { id: 'hacked', type: 'email' },
    });
    expect(next.fields[0].id).toBe('a');
    expect(next.fields[0].type).toBe('text');
  });

  it('updateField with an unknown id returns the same state', () => {
    const state = formOf([a]);
    const next = formDefinitionReducer(state, {
      type: 'updateField',
      id: 'zzz',
      patch: { label: 'X' },
    });
    expect(next).toBe(state);
  });

  it('moveField moves a field up and down', () => {
    const state = formOf([a, b, c]);
    const up = formDefinitionReducer(state, { type: 'moveField', id: 'c', direction: 'up' });
    expect(ids(up)).toEqual(['a', 'c', 'b']);
    const down = formDefinitionReducer(state, { type: 'moveField', id: 'a', direction: 'down' });
    expect(ids(down)).toEqual(['b', 'a', 'c']);
  });

  it('moveField at the edges returns the same state', () => {
    const state = formOf([a, b]);
    expect(formDefinitionReducer(state, { type: 'moveField', id: 'a', direction: 'up' })).toBe(state);
    expect(formDefinitionReducer(state, { type: 'moveField', id: 'b', direction: 'down' })).toBe(state);
  });

  it('setTitle changes only the title', () => {
    const state = formOf([a]);
    const next = formDefinitionReducer(state, { type: 'setTitle', title: 'Renamed' });
    expect(next.title).toBe('Renamed');
    expect(next.fields).toBe(state.fields);
  });

  it('never mutates the previous state', () => {
    const state = formOf([a, b]);
    const snapshot = JSON.stringify(state);
 formDefinitionReducer(state, { type: 'addField', field: c });
    formDefinitionReducer(state, { type: 'removeField', id: 'a' });
    formDefinitionReducer(state, { type: 'updateField', id: 'a', patch: { label: 'Z' } });
    formDefinitionReducer(state, { type: 'moveField', id: 'b', direction: 'up' });
    expect(JSON.stringify(state)).toBe(snapshot);
  });
});