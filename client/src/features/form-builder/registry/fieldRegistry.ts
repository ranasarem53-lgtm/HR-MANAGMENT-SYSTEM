/**
 * Field registry: pure data + pure functions per FieldType.
 *
 * No React dependencies.
 * Every FieldType must have exactly one registry entry.
 * Each entry provides type-safe defaults for its field variant.
 */

import type { FieldDefinition, FieldType } from '../types/field';

/** The variant of FieldDefinition matching widget kind T. */
export type FieldOf<T extends FieldType> = Extract<
  FieldDefinition,
  { type: T }
>;

/** Type-specific defaults without id, name, type or label. */
export type TypeDefaults<T extends FieldType> = Partial<
  Omit<FieldOf<T>, 'id' | 'name' | 'type' | 'label'>
>;

/** One registry entry per FieldType. */
export type FieldRegistry = {
  [T in FieldType]: {
    type: T;
    label: string;
    createDefaults(): TypeDefaults<T>;
  };
};

/**
 * Exhaustive field registry.
 *
 * satisfies validates the registry while preserving
 * the inferred types of individual entries.
 */
export const FIELD_REGISTRY = {
  text: {
    type: 'text',
    label: 'Text field',
    createDefaults: () => ({
      inputMode: 'text',
    }),
  },

  email: {
    type: 'email',
    label: 'Email field',
    createDefaults: () => ({
      inputMode: 'email',
    }),
  },

  password: {
    type: 'password',
    label: 'Password field',
    createDefaults: () => ({}),
  },

  date: {
    type: 'date',
    label: 'Date field',
    createDefaults: () => ({}),
  },

  radio: {
    type: 'radio',
    label: 'Radio group',
    createDefaults: () => ({
      options: [],
    }),
  },

  number: {
    type: 'number',
    label: 'Number field',
    createDefaults: () => ({
      integerOnly: false,
    }),
  },

  textarea: {
    type: 'textarea',
    label: 'Textarea',
    createDefaults: () => ({
      rows: 4,
    }),
  },

  select: {
    type: 'select',
    label: 'Select',
    createDefaults: () => ({
      options: [],
    }),
  },

  checkbox: {
    type: 'checkbox',
    label: 'Checkbox',
    createDefaults: () => ({
      checkedValue: 'on',
    }),
  },
} satisfies FieldRegistry;