/**
 * Properties panel for the selected field.
 *
 * Shows only the properties that exist in types/field.ts for the field's
 * variant. Number inputs keep local text state so typing is never wiped.
 */
import { useState } from 'react';

import type { FieldDefinition } from '../types/field';
import { parseNumberInput } from '../utils/parseNumberInput';
import { getFieldKey } from '../utils/getFieldKey';

import { SelectOptionsEditor } from './SelectOptionsEditor';
import { ConditionalRulesEditor } from './ConditionalRulesEditor';

interface FieldPropertiesPanelProps {
  field: FieldDefinition;
  otherFields: FieldDefinition[];
  onUpdate: (patch: Record<string, unknown>) => void;
}

const NUMBER_INVALID = 'Enter a valid number.';

/** Local text state for a numeric property. */
function NumberProperty(props: {
  id: string;
  label: string;
  value: number | undefined;
  onUpdate: (value: number | undefined) => void;
}) {
  const [text, setText] = useState(
    props.value === undefined ? '' : String(props.value),
  );

  function handleChange(next: string) {
    setText(next);

    const parsed = parseNumberInput(next);

    if (parsed === undefined) {
      props.onUpdate(undefined);
    } else if (typeof parsed === 'number') {
      props.onUpdate(parsed);
    }
  }

  const invalid =
    text.trim() !== '' && Number.isNaN(Number(text));

  return (
    <div>
      <label htmlFor={props.id}>{props.label}</label>

      <input
        id={props.id}
        type="text"
        inputMode="decimal"
        value={text}
        onChange={(e) => handleChange(e.target.value)}
      />

      {invalid && (
        <span className="field-error">{NUMBER_INVALID}</span>
      )}
    </div>
  );
}

export function FieldPropertiesPanel({
  field,
  otherFields,
  onUpdate,
}: FieldPropertiesPanelProps) {
  const [nameDraft, setNameDraft] = useState(field.name ?? '');
  const [nameError, setNameError] = useState<string | undefined>(
    undefined,
  );

  const takenKeys = new Set(otherFields.map(getFieldKey));

  function commitName(next: string) {
    setNameDraft(next);

    const trimmed = next.trim();

    if (trimmed === '') {
      setNameError(undefined);
      onUpdate({ name: undefined });
      return;
    }

    if (takenKeys.has(trimmed)) {
      setNameError('This name is already used by another field.');
      return;
    }

    setNameError(undefined);
    onUpdate({ name: trimmed });
  }

  return (
    <div>
      <h3>
        <button
          type="button"
          aria-label="Edit field properties"
          className="panel-title"
        >
          Edit field properties: {field.label}
        </button>
      </h3>

      <div>
        <label htmlFor="prop-label">Label</label>
        <input
          id="prop-label"
          type="text"
          value={field.label}
          onChange={(e) => onUpdate({ label: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="prop-name">Name</label>
        <input
          id="prop-name"
          type="text"
          value={nameDraft}
          onChange={(e) => commitName(e.target.value)}
        />
        {nameError && (
          <span className="field-error">{nameError}</span>
        )}
      </div>

      <div>
        <label htmlFor="prop-description">Description</label>
        <input
          id="prop-description"
          type="text"
          value={field.description ?? ''}
          onChange={(e) =>
            onUpdate({ description: e.target.value })
          }
        />
      </div>

      <div>
        <label htmlFor="prop-required">Required</label>
        <input
          id="prop-required"
          type="checkbox"
          checked={field.required === true}
          onChange={(e) =>
            onUpdate({ required: e.target.checked })
          }
        />
      </div>
       {(field.type === 'text' ||
        field.type === 'email' ||
        field.type === 'textarea') && (
        <>
          <div>
            <label htmlFor="prop-placeholder">Placeholder</label>
            <input
              id="prop-placeholder"
              type="text"
              value={field.placeholder ?? ''}
              onChange={(e) =>
                onUpdate({ placeholder: e.target.value })
              }
            />
          </div>

          <NumberProperty
            id="prop-minlength"
            label="Min length"
            value={field.minLength}
            onUpdate={(v) => onUpdate({ minLength: v })}
          />

          <NumberProperty
            id="prop-maxlength"
            label="Max length"
            value={field.maxLength}
            onUpdate={(v) => onUpdate({ maxLength: v })}
          />
        </>
      )}

      {field.type === 'textarea' && (
        <NumberProperty
          id="prop-rows"
          label="Rows"
          value={field.rows}
          onUpdate={(v) => onUpdate({ rows: v })}
        />
      )}

      {field.type === 'number' && (
        <>
          <NumberProperty
            id="prop-min"
            label="Min"
            value={field.min}
            onUpdate={(v) => onUpdate({ min: v })}
          />

          <NumberProperty
            id="prop-max"
            label="Max"
            value={field.max}
            onUpdate={(v) => onUpdate({ max: v })}
          />

          <NumberProperty
            id="prop-step"
            label="Step"
            value={field.step}
            onUpdate={(v) => onUpdate({ step: v })}
          />

          <div>
            <label htmlFor="prop-integeronly">
              Integer only
            </label>
            <input
              id="prop-integeronly"
              type="checkbox"
              checked={field.integerOnly === true}
              onChange={(e) =>
                onUpdate({ integerOnly: e.target.checked })
              }
            />
          </div>
        </>
      )}

      {field.type === 'select' && (
        <SelectOptionsEditor
          field={field}
          onUpdate={onUpdate}
        />
      )}

      {/* Conditional Logic */}
      <hr />

      <ConditionalRulesEditor
        condition={field.condition}
        otherFields={otherFields.map((item) => ({
          id: item.id,
          name: getFieldKey(item),
          label: item.label,
        }))}
        onChange={(condition) => onUpdate({ condition })}
      />
    </div>
  );
}