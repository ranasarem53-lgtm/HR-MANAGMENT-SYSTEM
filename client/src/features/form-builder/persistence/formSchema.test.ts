 import { describe, expect, it } from 'vitest';
import { createField } from '../factories/createField';
import { sampleForm } from '../fixtures/sampleForm';
import type { FormDefinition } from '../types/field';
import { formDefinitionSchema } from './formSchema';

function issuesText(result: { success: boolean; error?: { issues: unknown[] } }): string {
  return JSON.stringify(result.error?.issues ?? []);
}

describe('formDefinitionSchema', () => {
  it('accepts the sampleForm fixture without issues', () => {
    const result = formDefinitionSchema.safeParse(sampleForm);
    expect(result.success, issuesText(result)).toBe(true);
  });

  it('accepts createField output for every FieldType (strict fields catch missing props)', () => {
    const types = ['text', 'email', 'number', 'textarea', 'select', 'checkbox'] as const;
    for (const type of types) {
      const field = createField(type, undefined, () => 'id-' + type);
      const form = { ...sampleForm, fields: [field] };
      const result = formDefinitionSchema.safeParse(form);
      expect(result.success, 'field type ' + type + ' failed: ' + issuesText(result)).toBe(true);
    }
  });

  it('rejects a schemaVersion other than 1', () => {
    const result = formDefinitionSchema.safeParse({ ...sampleForm, schemaVersion: 2 });
    expect(result.success).toBe(false);
  });

  it('rejects an unknown field type in one of the fields', () => {
    const bad = { id: 'bad', type: 'magic', label: 'Bad' };
    const result = formDefinitionSchema.safeParse({
      ...sampleForm,
      fields: [...sampleForm.fields, bad],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((issue) => issue.path.join('.'));
      expect(paths.some((p) => p.startsWith('fields.') && p.endsWith('.type'))).toBe(true);
    }
  });

  it('rejects unknown properties on a field and on the form', () => {
    const onField = formDefinitionSchema.safeParse({
      ...sampleForm,
      fields: sampleForm.fields.map((f, i) => (i === 0 ? { ...f, extra: 1 } : f)),
    });
    expect(onField.success).toBe(false);

    const onForm = formDefinitionSchema.safeParse({ ...sampleForm, extra: 1 });
    expect(onForm.success).toBe(false);
  });

  it('rejects duplicate ids between two fields, mentioning the id', () => {
    const first = createField('text', undefined, () => 'dup');
    const second = createField('email', undefined, () => 'dup');
    const result = formDefinitionSchema.safeParse({ ...sampleForm, fields: [first, second] });
    expect(result.success).toBe(false);
    expect(issuesText(result)).toContain('dup');
  });

  it('rejects fields whose getFieldKey matches (name or id), mentioning the key', () => {
    const first = createField('text', { name: 'same' }, () => 'id-a');
    const second = createField('email', { name: 'same' }, () => 'id-b');
    const result = formDefinitionSchema.safeParse({ ...sampleForm, fields: [first, second] });
    expect(result.success).toBe(false);
    expect(issuesText(result)).toContain('same');
  });

  it('rejects a select with duplicate option values', () => {
    const select = createField(
      'select',
      {
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'a' },
        ],
      },
      () => 'sel',
    );
    const result = formDefinitionSchema.safeParse({ ...sampleForm, fields: [select] });
    expect(result.success).toBe(false);
  });

  it('rejects an empty label or an empty id', () => {
    const emptyLabel = { ...createField('text', undefined, () => 'x'), label: '' };
    const labelResult = formDefinitionSchema.safeParse({ ...sampleForm, fields: [emptyLabel] });
    expect(labelResult.success).toBe(false);

    const emptyId = { ...createField('text', undefined, () => 'x'), id: '' };
    const idResult = formDefinitionSchema.safeParse({ ...sampleForm, fields: [emptyId] });
    expect(idResult.success).toBe(false);
  });
 it('rejects empty createdAt / updatedAt strings', () => {
    expect(formDefinitionSchema.safeParse({ ...sampleForm, createdAt: '' }).success).toBe(false);
    expect(formDefinitionSchema.safeParse({ ...sampleForm, updatedAt: '' }).success).toBe(false);
  });

  it('compile-time: the inferred output is assignable to FormDefinition', () => {
    const parsed = formDefinitionSchema.parse(sampleForm);
    const typed: FormDefinition = parsed;
    expect(typed.id).toBe(sampleForm.id);
  });
});