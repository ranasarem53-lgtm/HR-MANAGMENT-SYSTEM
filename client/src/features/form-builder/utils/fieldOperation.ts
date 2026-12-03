import type { FieldDefinition } from '../types/field';
export function duplicateFormField(
    fields: FieldDefinition[],
    fieldId: string,
  ): FieldDefinition[] {
    const index = fields.findIndex(
      (field) => field.id === fieldId,
    );
  
    if (index === -1) {
      return fields;
    }
  
    const original = fields[index];
  
    const copy = structuredClone(original);
  
    const id = crypto.randomUUID();
  
    copy.id = id;
    copy.name = `${original.name ?? original.type}_copy_${id.slice(0, 8)}`;
    copy.label =` ${original.label} (Copy)`;
  
    return [
      ...fields.slice(0, index + 1),
      copy,
      ...fields.slice(index + 1),
    ];
  }
/**
 * Move a field one position up or down in the list.
 * Returns the same array reference when the move is a no-op
 * (field not found, already at the target edge, or empty list).
 */
export function moveFormField(
  fields: FieldDefinition[],
  fieldId: string,
  direction: 'up' | 'down',
): FieldDefinition[] {
  const index = fields.findIndex((field) => field.id === fieldId);

  if (index === -1) {
    return fields;
  }

  const target = direction === 'up' ? index - 1 : index + 1;

  if (target < 0 || target >= fields.length) {
    return fields;
  }

  const next = [...fields];
  const moved = next[index]!;
  next[index] = next[target]!;
  next[target] = moved;

  return next;
}
