/** Add / remove / rename select-field options. */
import { useState } from 'react';
import type { SelectField, SelectOption } from '../types/field';

interface SelectOptionsEditorProps {
  field: SelectField;
  onUpdate: (patch: Record<string, unknown>) => void;
}

export function SelectOptionsEditor({ field, onUpdate }: SelectOptionsEditorProps) {
  const [newLabel, setNewLabel] = useState('');

  function addOption() {
    const label = newLabel.trim();
    if (label === '') {
      return;
    }
    // Unique value derived from the label; fall back to the label itself.
    let value = label;
    const taken = new Set(field.options.map((o) => o.value));
    if (taken.has(value)) {
      value = label + '_' + (field.options.length + 1);
    }
    const options = field.options.concat([{ value, label }]);
    onUpdate({ options });
    setNewLabel('');
  }

  function removeOption(option: SelectOption) {
    onUpdate({ options: field.options.filter((o) => o.value !== option.value) });
  }

  function renameOption(option: SelectOption, label: string) {
    onUpdate({
      options: field.options.map((o) =>
        o.value === option.value ? { ...o, label } : o,
      ),
    });
  }

  return (
    <div className="select-options-editor">
      <h4>Options</h4>
      <ul>
        {field.options.map((option) => (
          <li key={option.value}>
            <label htmlFor={'option-label-' + option.value}>
              Option text for {option.label}
            </label>
            <input
              id={'option-label-' + option.value}
              type="text"
              value={option.label}
              onChange={(e) => renameOption(option, e.target.value)}
            />
            <button
              type="button"
              aria-label={'Remove option ' + option.label}
              onClick={() => removeOption(option)}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>
      <div className="select-options-add">
        <label htmlFor="select-options-new">Option label</label>
        <input
          id="select-options-new"
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
        />
        <button type="button" aria-label="Add option" onClick={addOption}>
          Add option
        </button>
      </div>
    </div>
  );
}
