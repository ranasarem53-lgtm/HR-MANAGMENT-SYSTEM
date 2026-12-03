/**
 * FormFileControls: Export / Import JSON buttons for the form editor.
 *
 * Export is delegated to the parent via onExport. Import reads a JSON file,
 * validates it with parseForm, and either hands the parsed form to onImport
 * or renders readable errors in an alert list.
 */
import { useRef, useState } from 'react';
import type { FormDefinition } from '../types/field';
import { parseForm } from '../persistence/serializeForm';

const MAX_ERROR_LINES = 5;

interface FormFileControlsProps {
  onExport: () => void;
  onImport: (form: FormDefinition) => void;
}

export function FormFileControls({ onExport, onImport }: FormFileControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[] | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }
    const text = await file.text();
    const result = parseForm(text);
    if (result.ok === false) {
      setErrors(result.errors);
      return;
    }
    setErrors(null);
    onImport(result.form);
  }

  const shown = errors ? errors.slice(0, MAX_ERROR_LINES) : [];
  const rest = errors ? errors.length - shown.length : 0;

  return (
    <div className="form-file-controls">
      <button type="button" className="form-file-button" onClick={onExport}>
        Export JSON
      </button>
      <button
        type="button"
        className="form-file-button"
        onClick={() => inputRef.current?.click()}
      >
        Import JSON
      </button>
      <label htmlFor="form-file-import" className="sr-only">Import JSON</label>
      <input
        ref={inputRef}
        id="form-file-import"
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const input = e.target;
          const file = input.files?.[0];
          void handleFile(file).finally(() => {
            input.value = '';
          });
        }}
      />
      {errors !== null && shown.length > 0 && (
        <ul role="alert" className="form-file-errors">
          {shown.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
          {rest > 0 && <li>and {rest} more</li>}
        </ul>
      )}
    </div>
  );
}