import type { CSSProperties } from 'react';

import type {
  FormDefinition,
  FormField,
} from '../../types/field';

import {
  fieldStyle,
  gridStyle,
  resolveLayout,
} from '../../layout/formGrid';

import '../../layout/formGrid.css';

interface FormCanvasProps {
  fields: FormField[];
  gridLayout: FormDefinition['gridLayout'];
  selectedFieldId: string | null;
  onSelectField: (id: string) => void;
  onDeleteField: (id: string) => void;
  onDuplicateField: (id: string) => void;
  onMoveField: (id: string, direction: 'up' | 'down') => void;
}

export function FormCanvas({
  fields,
  gridLayout,
  selectedFieldId,
  onSelectField,
  onDeleteField,
  onDuplicateField,
  onMoveField,
}: FormCanvasProps) {
  const layout = resolveLayout(gridLayout);

  return (
    <main className="form-canvas">
      <h2>Form Preview</h2>

      {fields.length === 0 ? (
        <div className="form-canvas-empty">
          <p>Your form is empty.</p>
          <span>Add a field from the sidebar.</span>
        </div>
      ) : (
        <div
          className={
            gridLayout
              ? 'fb-grid'
              : 'fb-grid fb-grid-stacked'
          }
          style={gridStyle(layout) as CSSProperties}
        >
          {fields.map((field, index) => (
            <div
              key={field.id}
              className={`fb-grid-item form-canvas-field${
                selectedFieldId === field.id ? 'selected' : ''
              }`}
              style={
                gridLayout
                  ? (fieldStyle(field, layout) as CSSProperties)
                  : { gridColumn: '1 / -1' }
              }
            >
              <button
                type="button"
                className="form-canvas-select"
                onClick={() => onSelectField(field.id)}
              >
                <strong>{field.label}</strong>
                <span>{field.type}</span>
                {field.required && <span>Required</span>}
              </button>

              <button
                type="button"
                disabled={index === 0}
                onClick={() => onMoveField(field.id, 'up')}
              >
                Move Up
              </button>

              <button
                type="button"
                disabled={index === fields.length - 1}
                onClick={() => onMoveField(field.id, 'down')}
              >
                Move Down
              </button>

              <button
                type="button"
                onClick={() => onDuplicateField(field.id)}
                aria-label={`Duplicate ${field.label}`}
              >
                Duplicate
              </button>

              <button
                type="button"
                aria-label={`Delete ${field.label}`}
                onClick={() => onDeleteField(field.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}