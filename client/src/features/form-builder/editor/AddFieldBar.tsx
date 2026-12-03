/** Bar of "Add <type>" buttons, one per FieldType, from FIELD_REGISTRY labels. */
import type { FieldType } from '../types/field';

interface AddFieldBarProps {
  types: FieldType[];
  labelFor: (type: FieldType) => string;
  onAdd: (type: FieldType) => void;
}

export function AddFieldBar({ types, labelFor, onAdd }: AddFieldBarProps) {
  return (
    <div className="add-field-bar" role="group" aria-label="Add a field">
      {types.map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => onAdd(type)}
          aria-label={labelFor(type)}
        >
          {labelFor(type)}
        </button>
      ))}
    </div>
  );
}
