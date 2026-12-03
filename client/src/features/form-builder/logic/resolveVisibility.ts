/**
 * Runtime conditional-logic resolution.
 *
 * Bridges field values to the existing evaluateConditions engine:
 * rules reference source fields by `fieldId`, and the value read for a
 * rule is that field's storage key (`name ?? id`, via getFieldKey).
 */
import type {
  FieldDefinition,
  FormDefinition,
  FormValues,
} from '../types/field';
import { evaluateConditions } from './evaluateCondition';
import { getFieldKey } from '../utils/getFieldKey';

/** Runtime conditional evaluation result for a whole form. */
export interface FieldVisibility {
  /** Storage keys (getFieldKey) of the fields visible right now. */
  visibleKeys: ReadonlySet<string>;
  /** True when the given field is currently visible. */
  isVisible: (field: FieldDefinition) => boolean;
}

/**
 * Evaluate every field's `condition` against the current runtime values.
 * Fields without a condition stay visible. Hidden fields keep their
 * values — only rendering/validation respect visibility.
 */
export function resolveVisibility(
  form: FormDefinition,
  values: FormValues,
): FieldVisibility {
  const keyById = new Map<string, string>();

  for (const field of form.fields) {
    keyById.set(field.id, getFieldKey(field));
  }

  const visibleKeys = new Set<string>();

  for (const field of form.fields) {
    const visible = evaluateConditions(field.condition, values, (fieldId) =>
      values[keyById.get(fieldId) ?? fieldId],
    );

    if (visible) {
      visibleKeys.add(getFieldKey(field));
    }
  }

  return {
    visibleKeys,
    isVisible: (field) => visibleKeys.has(getFieldKey(field)),
  };
}
