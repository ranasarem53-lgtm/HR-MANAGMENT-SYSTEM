import { describe, expect, it } from 'vitest';
import type { FormDefinition, FormValues } from '../types/field';
import { resolveVisibility } from './resolveVisibility';

function definition(fields: FormDefinition['fields']): FormDefinition {
  return {
    id: 'form',
    title: 'Form',
    fields,
    schemaVersion: 1,
  };
}

describe('resolveVisibility', () => {
  it('shows fields without conditions', () => {
    const form = definition([
      { id: 'f-a', type: 'text', label: 'A', name: 'a' },
    ]);

    expect(resolveVisibility(form, {}).visibleKeys.has('a')).toBe(true);
  });

  it('resolves rule values by fieldId through the storage key', () => {
    const form = definition([
      { id: 'f-src', type: 'text', label: 'Src', name: 'src' },
      {
        id: 'f-target',
        type: 'text',
        label: 'Target',
        name: 'target',
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'f-src', operator: 'equals', value: 'yes' }],
        },
      },
    ]);

    const values: FormValues = { src: 'yes', target: '' };
    expect(resolveVisibility(form, values).isVisible(form.fields[1])).toBe(
      true,
    );

    // No `name`: fieldId maps back to the plain id.
    const plain = definition([
      { id: 'plain', type: 'text', label: 'Plain' },
      {
        id: 'dep',
        type: 'text',
        label: 'Dep',
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'plain', operator: 'equals', value: 'go' }],
        },
      },
    ]);
    expect(
      resolveVisibility(plain, { plain: 'go' }).isVisible(plain.fields[1]),
    ).toBe(true);
  });

  it('hide action inverts the rule result', () => {
    const form = definition([
      { id: 'f-a', type: 'text', label: 'A', name: 'a' },
      {
        id: 'f-b',
        type: 'text',
        label: 'B',
        name: 'b',
        condition: {
          action: 'hide',
          match: 'all',
          rules: [{ fieldId: 'f-a', operator: 'isNotEmpty' }],
        },
      },
    ]);

    expect(
      resolveVisibility(form, { a: 'x' }).isVisible(form.fields[1]),
    ).toBe(false);
    expect(resolveVisibility(form, { a: '' }).isVisible(form.fields[1])).toBe(
      true,
    );
  });

  it('supports any / all matching across operators', () => {
    const form = definition([
      { id: 'f-a', type: 'text', label: 'A', name: 'a' },
      { id: 'f-b', type: 'text', label: 'B', name: 'b' },
      {
        id: 'f-any',
        type: 'text',
        label: 'Any',
        name: 'anyf',
        condition: {
          action: 'show',
          match: 'any',
          rules: [
            { fieldId: 'f-a', operator: 'equals', value: '1' },
            { fieldId: 'f-b', operator: 'contains', value: 'x' },
          ],
        },
      },
      {
        id: 'f-all',
        type: 'text',
        label: 'All',
        name: 'allf',
        condition: {
          action: 'show',
          match: 'all',
          rules: [
            { fieldId: 'f-a', operator: 'equals', value: '1' },
            { fieldId: 'f-b', operator: 'contains', value: 'x' },
          ],
        },
      },
    ]);

    const both: FormValues = { a: '1', b: 'xx' };
    const onlyOne: FormValues = { a: '1', b: '' };

    expect(resolveVisibility(form, both).visibleKeys.has('anyf')).toBe(true);
    expect(resolveVisibility(form, both).visibleKeys.has('allf')).toBe(true);
    expect(resolveVisibility(form, onlyOne).visibleKeys.has('anyf')).toBe(
      true,
    );
    expect(resolveVisibility(form, onlyOne).visibleKeys.has('allf')).toBe(
      false,
    );
  });
});
