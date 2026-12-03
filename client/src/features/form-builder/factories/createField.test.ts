import { describe, expect, it } from 'vitest';
import { createField } from './createField';
import type { SelectField } from '../types/field';

describe('createField', () => {
  it('creates each kind with correct defaults', () => {
    const text = createField('text', undefined, () => 'id-text');
    expect(text.type).toBe('text');
    expect(text.label).toBe('Text field');
    expect(text.inputMode).toBe('text');

    const email = createField('email', undefined, () => 'id-email');
    expect(email.type).toBe('email');
    expect(email.label).toBe('Email field');

    const number = createField('number', undefined, () => 'id-number');
    expect(number.type).toBe('number');
    expect(number.integerOnly).toBe(false);

    const textarea = createField('textarea', undefined, () => 'id-textarea');
    expect(textarea.type).toBe('textarea');
    expect(textarea.rows).toBe(4);

    const select = createField('select', undefined, () => 'id-select');
    expect(select.type).toBe('select');
    expect(select.options).toEqual([]);

    const checkbox = createField('checkbox', undefined, () => 'id-checkbox');
    expect(checkbox.type).toBe('checkbox');
    expect(checkbox.checkedValue).toBe('on');
  });

  it('generates unique ids with the default generator', () => {
    const a = createField('text');
    const b = createField('text');
    expect(a.id).not.toBe(b.id);
    expect(typeof a.id).toBe('string');
    expect(a.id.length).toBeGreaterThan(0);
  });

  it('uses an injected id generator and derives name from the type fragment', () => {
    const a = createField('select', undefined, () => 'aaaa-bbbb-cccc');
    const b = createField('select', undefined, () => 'dddd-eeee-ffff');
    expect(a.id).toBe('aaaa-bbbb-cccc');
    expect(b.id).toBe('dddd-eeee-ffff');
    expect(a.name.startsWith('select_')).toBe(true);
    expect(a.name).toBe('select_bbbbcccc'); // slug of id, last 8 chars
    expect(b.name).toBe('select_eeeeffff');
  });

  it('gives overrides priority over defaults', () => {
    const field = createField('select', {
      label: 'Country',
      required: true,
      name: 'country',
    }, () => 'id-1');
    expect(field.label).toBe('Country');
    expect(field.required).toBe(true);
    expect(field.name).toBe('country');
  });

  it('starts a select field with an options array that overrides can replace', () => {
    const field = createField('select', undefined, () => 'id-2') as SelectField;
    expect(Array.isArray(field.options)).toBe(true);
    expect(field.options).toHaveLength(0);

    const withOptions = createField('select', {
      options: [{ value: 'a', label: 'A' }],
    }, () => 'id-3');
    expect(withOptions.options).toEqual([{ value: 'a', label: 'A' }]);
  });
});
