import { describe, expect, it } from 'vitest';

import { FIELD_REGISTRY } from './fieldRegistry';

import type {
  FieldDefinition,
  FieldType,
} from '../types/field';

const ALL_TYPES: FieldType[] = [
  'text',
  'email',
  'password',
  'number',
  'date',
  'textarea',
  'select',
  'radio',
  'checkbox',
];

describe('FIELD_REGISTRY', () => {
  it('contains an entry for every FieldType without exception', () => {
    for (const type of ALL_TYPES) {
      expect(
        FIELD_REGISTRY[type],
        `Missing registry entry for "${type}"`,
      ).toBeDefined();
    }

    expect(Object.keys(FIELD_REGISTRY).sort()).toEqual(
      [...ALL_TYPES].sort(),
    );
  });

  it('has entry.type matching its registry key', () => {
    for (const [key, entry] of Object.entries(FIELD_REGISTRY)) {
      expect(entry.type).toBe(key);
    }
  });

  it('provides a label and createDefaults for every entry', () => {
    for (const entry of Object.values(FIELD_REGISTRY)) {
      expect(typeof entry.label).toBe('string');
      expect(entry.label.length).toBeGreaterThan(0);

      expect(typeof entry.createDefaults).toBe('function');
      expect(entry.createDefaults()).toBeDefined();
    }
  });

  it('returns type-specific defaults', () => {
    expect(FIELD_REGISTRY.select.createDefaults()).toEqual({
      options: [],
    });

    expect(FIELD_REGISTRY.checkbox.createDefaults()).toEqual({
      checkedValue: 'on',
    });

    expect(FIELD_REGISTRY.textarea.createDefaults()).toEqual({
      rows: 4,
    });

    expect(FIELD_REGISTRY.number.createDefaults()).toEqual({
      integerOnly: false,
    });

    expect(FIELD_REGISTRY.text.createDefaults()).toEqual({
      inputMode: 'text',
    });

    expect(FIELD_REGISTRY.email.createDefaults()).toEqual({
      inputMode: 'email',
    });

    expect(FIELD_REGISTRY.password.createDefaults()).toEqual({});
    expect(FIELD_REGISTRY.date.createDefaults()).toEqual({});

    expect(FIELD_REGISTRY.radio.createDefaults()).toEqual({
      options: [],
    });
  });

  it('createDefaults never includes id, name, type or label', () => {
    for (const entry of Object.values(FIELD_REGISTRY)) {
      const defaults = entry.createDefaults() as Partial<FieldDefinition>;

      expect(defaults.id).toBeUndefined();
      expect(defaults.name).toBeUndefined();
      expect(defaults.type).toBeUndefined();
      expect(defaults.label).toBeUndefined();
    }
  });

  it('creates independent defaults for each select field', () => {
    const firstSelect = FIELD_REGISTRY.select.createDefaults();
    const secondSelect = FIELD_REGISTRY.select.createDefaults();

    expect(firstSelect.options).not.toBe(secondSelect.options);
  });

  it('does not share mutable defaults between radio fields', () => {
    const firstRadio = FIELD_REGISTRY.radio.createDefaults();
    const secondRadio = FIELD_REGISTRY.radio.createDefaults();

    firstRadio.options?.push({
      label: 'Option 1',
      value: 'option-1',
    });

    expect(secondRadio.options).toEqual([]);
  });
});