/** Stable storage key for a field: its form-control name, falling back to id. */
import type { BaseField } from '../types/field';

/** getFieldKey(f) = f.name ?? f.id */
export function getFieldKey(field: BaseField): string {
  return field.name ?? field.id;
}
