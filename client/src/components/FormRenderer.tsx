 import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import type {
  FormDefinition,
  FormField,
  FormValues,
} from '../features/form-builder/types/field';

export type { FormValues } from '../features/form-builder/types/field';

import {
  fieldStyle,
  resolveLayout,
} from '../features/form-builder/layout/formGrid';

import { evaluateConditions } from '../features/form-builder/logic/evaluateCondition';

import {
  buildFormSchema,
  issuesByField,
} from '../features/form-builder/validation/buildFormSchema';

import '../features/form-builder/layout/formGrid.css';

interface FormRendererProps {
  form: FormDefinition;
  onSubmit: (values: FormValues) => void;
  initialValues?: FormValues;
  onStateChange?: (state: {
    values: FormValues;
    errors: Record<string, string>;
  }) => void;
}

const getFieldName = (field: FormField): string => {
  return field.name ?? field.id;
};

export const FormRenderer: React.FC<FormRendererProps> = ({
  form,
  onSubmit,
  initialValues,
  onStateChange,
}) => {
  const [values, setValues] = useState<FormValues>(
    () => initialValues ?? {},
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form values when initial values change.
  useEffect(() => {
    setValues(initialValues ?? {});
    setErrors({});
  }, [initialValues]);

  const resolvedLayout = resolveLayout(form.gridLayout);

  // Resolve a condition's field ID to its actual stored value.
  const getFieldValue = useCallback(
    (fieldId: string, currentValues: FormValues) => {
      const sourceField = form.fields.find(
        (field) => field.id === fieldId,
      );

      if (!sourceField) {
        return currentValues[fieldId];
      }

      return currentValues[getFieldName(sourceField)];
    },
    [form.fields],
  );

  // Determine which fields should currently be visible.
  const visibleFields = useMemo(
    () =>
      form.fields.filter((field) =>
        evaluateConditions(
          field.condition,
          values,
          (fieldId) => getFieldValue(fieldId, values),
        ),
      ),
    [form.fields, values, getFieldValue],
  );

  // Get values belonging only to visible fields.
  const getVisibleValues = useCallback(
    (currentValues: FormValues): FormValues => {
      const result: FormValues = {};

      const visibleNames = new Set(
        form.fields
          .filter((field) =>
            evaluateConditions(
              field.condition,
              currentValues,
              (fieldId) =>
                getFieldValue(fieldId, currentValues),
            ),
          )
          .map(getFieldName),
      );

      visibleNames.forEach((name) => {
        if (name in currentValues) {
          result[name] = currentValues[name];
        }
      });

      return result;
    },
    [form.fields, getFieldValue],
  );

  const notify = useCallback(
    (
      nextValues: FormValues,
      nextErrors: Record<string, string>,
    ) => {
      onStateChange?.({
        values: getVisibleValues(nextValues),
        errors: nextErrors,
      });
    },
    [getVisibleValues, onStateChange],
  );

  // Update a field and clear errors for fields that become hidden.
  const handleChange = (
    fieldName: string,
    value: FormValues[string],
  ) => {
    const nextValues: FormValues = {
      ...values,
      [fieldName]: value,
    };

    const nextErrors = { ...errors };

    delete nextErrors[fieldName];

    const visibleNames = new Set(
      form.fields
        .filter((field) =>
          evaluateConditions(
            field.condition,
            nextValues,
            (fieldId) =>
              getFieldValue(fieldId, nextValues),
          ),
        )
        .map(getFieldName),
    );

    Object.keys(nextErrors).forEach((errorName) => {
      if (!visibleNames.has(errorName)) {
        delete nextErrors[errorName];
      }
    });

    setValues(nextValues);
    setErrors(nextErrors);

    notify(nextValues, nextErrors);
  };
// Validate visible fields using Zod before submission.
  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const visibleValues = getVisibleValues(values);

    const schema = buildFormSchema({
      ...form,
      fields: visibleFields,
    });

    const result = schema.safeParse(visibleValues);

    if (!result.success) {
      const fieldIssues = issuesByField(result.error);

      const nextErrors: Record<string, string> = {};

      for (const [key, messages] of fieldIssues) {
        const message = messages[0];

        if (message) {
          nextErrors[key] = message;
        }
      }

      setErrors(nextErrors);
      notify(values, nextErrors);

      return;
    }

    setErrors({});
    notify(values, {});

    onSubmit(result.data as FormValues);
  };

  const getPlaceholder = (field: FormField): string => {
    return field.placeholder ?? '';
  };

  const getInputValue = (
    value: FormValues[string],
  ): string | number => {
    if (
      typeof value === 'string' ||
      typeof value === 'number'
    ) {
      return value;
    }

    return '';
  };

  const renderField = (field: FormField) => {
    const fieldName = getFieldName(field);

    const commonClasses =
      'w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500';

    if (field.type === 'textarea') {
      return (
        <textarea
          id={field.id}
          name={fieldName}
          rows={field.rows ?? 3}
          placeholder={getPlaceholder(field)}
          value={getInputValue(values[fieldName])}
          onChange={(event) =>
            handleChange(fieldName, event.target.value)
          }
          className={commonClasses}
          readOnly={field.readOnly}
        />
      );
    }

    if (field.type === 'select') {
      return (
        <select
          id={field.id}
          name={fieldName}
          value={String(values[fieldName] ?? '')}
          onChange={(event) => {
            const option = field.options.find(
              (item) =>
                String(item.value) === event.target.value,
            );

            handleChange(
              fieldName,
              option?.value ?? event.target.value,
            );
          }}
          className={commonClasses}
          disabled={field.readOnly}
        >
          <option value="">
            {getPlaceholder(field) || 'اختر خياراً'}
          </option>

          {field.options.map((option) => (
            <option
              key={String(option.value)}
              value={String(option.value)}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
        </select>
      );
    }

    if (field.type === 'radio') {
      return (
        <div className="space-y-2">
          {field.options.map((option) => (
            <label
              key={String(option.value)}
              className="flex items-center gap-2 text-slate-300"
            >
              <input
                type="radio"
                name={fieldName}
                value={String(option.value)}
                checked={
                  String(values[fieldName] ?? '') ===
                  String(option.value)
                }
                onChange={() =>
                  handleChange(fieldName, option.value)
                }
                disabled={Boolean(
                  field.readOnly || option.disabled,
                )}
              />

              <span>{option.label}</span>
            </label>
          ))}
        </div>
      );
    }

    if (field.type === 'checkbox') {
      return (
        <label className="flex items-center gap-2 text-slate-300">
 <input
            id={field.id}
            name={fieldName}
            type="checkbox"
            checked={values[fieldName] === true}
            onChange={(event) =>
              handleChange(fieldName, event.target.checked)
            }
            disabled={field.readOnly}
          />

          <span>{field.label}</span>
        </label>
      );
    }

    return (
      <input
        id={field.id}
        name={fieldName}
        type={field.type}
        placeholder={getPlaceholder(field)}
        value={getInputValue(values[fieldName])}
        onChange={(event) => {
          const value =
            field.type === 'number'
              ? event.target.value === ''
                ? undefined
                : Number(event.target.value)
              : event.target.value;

          handleChange(fieldName, value);
        }}
        className={commonClasses}
        readOnly={field.readOnly}
        min={field.type === 'number' ? field.min : undefined}
        max={field.type === 'number' ? field.max : undefined}
        step={field.type === 'number' ? field.step : undefined}
      />
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">
          {form.title}
        </h2>

        {form.description && (
          <p className="text-sm text-slate-400 mt-1">
            {form.description}
          </p>
        )}
      </div>

      <div
        className={
          form.gridLayout
            ? 'fb-grid'
            : 'fb-grid fb-grid-stacked'
        }
        style={
          form.gridLayout
            ? undefined
            : { gridTemplateColumns: '1fr' }
        }
      >
        {visibleFields.map((field) => {
          const fieldName = getFieldName(field);

          return (
            <div
              key={field.id}
              className="fb-grid-item"
              style={
                form.gridLayout
                  ? (fieldStyle(
                      field,
                      resolvedLayout,
                    ) as React.CSSProperties)
                  : { gridColumn: '1 / -1' }
              }
            >
              {field.type !== 'checkbox' && (
                <label
                  htmlFor={field.id}
                  className="block text-sm font-medium text-slate-300 mb-1"
                >
                  {field.label}

                  {field.required && (
                    <span className="text-red-400"> *</span>
                  )}
                </label>
              )}

              {renderField(field)}

              {errors[fieldName] && (
                <span className="text-xs text-red-400 mt-1 block">
                  {errors[fieldName]}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="submit"
        className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
      >
        إرسال البيانات والتحقق
      </button>
    </form>
  );
};

export default FormRenderer;