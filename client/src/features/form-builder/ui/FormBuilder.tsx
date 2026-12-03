 /**
 * Form component: the rendering stage of the form-builder.
 *
 * Maps FieldDefinition -> UI controls via useFormState only.
 * It never re-implements validation; the schema judges the values.
 */
import { useMemo } from 'react';
import type { FieldDefinition, FormDefinition, FormValues } from '../types/field';
import { useFormState } from '../state/useFormState';
import { getFieldKey } from '../utils/getFieldKey';
import { NumberInput } from './fields/NumberInput';

interface FormProps {
  definition: FormDefinition;
  onValid: (values: FormValues) => void;
}

type Change = (key: string, value: unknown) => void;
type Blur = (key: string) => void;

/** Space-separated ids of the description and error elements, if present. */
function describedByFor(field: FieldDefinition, error: string | undefined) {
  const ids: string[] = [];
  if (field.description) ids.push(field.id + '-desc');
  if (error !== undefined) ids.push(field.id + '-error');
  return ids.length > 0 ? ids.join(' ') : undefined;
}

/** FieldDefinition -> input element mapping. */
function ControlForField(
  field: FieldDefinition,
  value: unknown,
  error: string | undefined,
  onChange: Change,
  onBlur: Blur,
) {
  const key = getFieldKey(field);
  const describedBy = describedByFor(field, error);
  const invalid = error !== undefined;
  const required = field.required === true;

  switch (field.type) {
    case 'text':
    case 'email':
      return (
        <input
          id={field.id}
          type={field.type}
          value={typeof value === 'string' ? value : ''}
          aria-invalid={invalid}
          aria-required={required}
          aria-describedby={describedBy}
          onChange={(e) => onChange(key, e.target.value)}
          onBlur={() => onBlur(key)}
          placeholder={field.placeholder}
          maxLength={field.maxLength}
        />
      );

    case 'textarea':
      return (
        <textarea
          id={field.id}
          value={typeof value === 'string' ? value : ''}
          aria-invalid={invalid}
          aria-required={required}
          aria-describedby={describedBy}
          onChange={(e) => onChange(key, e.target.value)}
          onBlur={() => onBlur(key)}
          placeholder={field.placeholder}
          rows={field.rows}
          maxLength={field.maxLength}
        />
      );

    case 'number':
      return (
        <NumberInput
          id={field.id}
          value={value}
          invalid={invalid}
          required={required}
          describedBy={describedBy}
          placeholder={field.placeholder}
          onChange={(v) => onChange(key, v)}
          onBlur={() => onBlur(key)}
        />
      );

    case 'select':
      return (
        <select
          id={field.id}
          value={typeof value === 'string' ? value : ''}
          aria-invalid={invalid}
          aria-required={required}
          aria-describedby={describedBy}
          onChange={(e) => onChange(key, e.target.value)}
          onBlur={() => onBlur(key)}
        >
          <option value="">{field.placeholder ?? ''}</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
      );

    case 'checkbox':
      return (
        <input
          id={field.id}
          type="checkbox"
          checked={value === true}
          aria-invalid={invalid}
          aria-required={required}
          aria-describedby={describedBy}
          onChange={(e) => onChange(key, e.target.checked)}
          onBlur={() => onBlur(key)}
        />
      );
  }
}

/** Render a FieldDefinition as a labeled control. */
function FieldRow(
  field: FieldDefinition,
  value: unknown,
  error: string | undefined,
 onChange: Change,
  onBlur: Blur,
) {
  return (
    <div key={field.id}>
      <label htmlFor={field.id}>{field.label}</label>
      {field.required === true && <span aria-hidden="true"> *</span>}
      {field.description && (
        <div id={field.id + '-desc'}>{field.description}</div>
      )}
      {ControlForField(field, value, error, onChange, onBlur)}
      {error !== undefined && (
        <span id={field.id + '-error'} role="alert" style={{ color: 'crimson' }}>
          {error}
        </span>
      )}
    </div>
  );
}

/** The full form: wiring only, conditional visibility included. */
export function FormBuilder({ definition, onValid }: FormProps) {
  const { values, errors, visibleKeys, setValue, blurField, handleSubmit, reset } =
    useFormState(definition);

  // Hidden fields keep their values; they are just not rendered.
  const visibleFields = useMemo(
    () =>
      definition.fields.filter((field) =>
        visibleKeys.has(getFieldKey(field)),
      ),
    [definition.fields, visibleKeys],
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit(onValid);
      }}
    >
      {visibleFields.map((field) => {
        const key = getFieldKey(field);
        return FieldRow(field, values[key], errors[key], setValue, blurField);
      })}
      <button type="submit">Submit</button>
      <button type="button" onClick={() => reset()}>
        Reset
      </button>
    </form>
  );
}