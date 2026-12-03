import type { FieldType } from '../../types/field';

interface FieldSidebarProps {
  onAddField: (type: FieldType) => void;
}

const fieldTypes: { type: FieldType; label: string }[] = [
  { type: 'text', label: 'Text' },
  { type: 'email', label: 'Email' },
  { type: 'password', label: 'Password' },
  { type: 'number', label: 'Number' },
  { type: 'date', label: 'Date' },
  { type: 'textarea', label: 'Textarea' },
  { type: 'select', label: 'Select' },
  { type: 'radio', label: 'Radio' },
  { type: 'checkbox', label: 'Checkbox' },
];

export function FieldSidebar({ onAddField }: FieldSidebarProps) {
  return (
    <aside className="field-sidebar">
      <h2>Field Types</h2>

      <p>Choose a field to add to your form.</p>

      <div className="field-sidebar-list">
        {fieldTypes.map((field) => (
          <button
            key={field.type}
            type="button"
            onClick={() => onAddField(field.type)}
          >
            + {field.label}
          </button>
        ))}
      </div>
    </aside>
  );
}