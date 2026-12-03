/**
 * Compute the initial runtime values for a form definition.
 */

import type {
  FieldDefinition,
  FormDefinition,
  FormValues,
  JsonValue,
} from '../types/field';

import { getFieldKey } from './getFieldKey';

export function getDefaultValues(
  form: FormDefinition,
): FormValues {
  const values: FormValues = {};

  for (const field of form.fields) {
    values[getFieldKey(field)] = defaultValueFor(field);
  }

  return values;
}

function defaultValueFor(
  field: FieldDefinition,
): JsonValue | undefined {
  if (field.defaultValue !== undefined) {
    return field.defaultValue;
  }

  switch (field.type) {
    case 'text':
    case 'email':
    case 'password':
    case 'date':
    case 'textarea':
    case 'select':
    case 'radio':
      return '';

    case 'checkbox':
      return false;

    case 'number':
      return undefined;
      default: {
        throw new Error(`Unhandled field type`);
      }

  }
}