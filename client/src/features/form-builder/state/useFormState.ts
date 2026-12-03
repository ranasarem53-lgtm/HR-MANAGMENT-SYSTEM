 /**
 * useFormState — the React binding for the form-builder core.
 *
 * Wiring only: state (formReducer), schema (buildFormSchema),
 * defaults (getDefaultValues). No widget rendering here.
 */

import { useCallback, useMemo, useReducer } from 'react';

import type { FormDefinition, FormValues } from '../types/field';
import { buildFormSchema, issuesByField } from '../validation';
import { getDefaultValues } from '../utils/getDefaultValues';
import { getFieldKey } from '../utils/getFieldKey';
import { resolveVisibility } from '../logic/resolveVisibility';
import { createInitialState } from './createInitialState';
import { formReducer, type ChangeValue } from './formReducer';

/** Result also exposes conditional-logic visibility for the renderer. */
export interface UseFormStateResult {
  values: FormValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean>;

  /** Fields currently visible per their conditional rules. */
  visibleKeys: ReadonlySet<string>;

  /** Update one field's value and revalidate when appropriate. */
  setValue: (key: string, value: ChangeValue) => void;

  /** Mark a field as touched and validate it. */
  blurField: (key: string) => void;

  /** Validate the form and call onValid when successful. */
  handleSubmit: (onValid: (data: FormValues) => void) => void;

  /** Restore initial values or the supplied values. */
  reset: (values?: FormValues) => void;
}

export function useFormState(
  form: FormDefinition,
): UseFormStateResult {
  const initialValues = useMemo(
    () => getDefaultValues(form),
    [form],
  );

  const [state, dispatch] = useReducer(
    formReducer,
    initialValues,
    createInitialState,
  );

  // Field values determine which fields are visible.
  const visibleKeys = useMemo(
    () => resolveVisibility(form, state.values).visibleKeys,
    [form, state.values],
  );

  // Validate visible fields only.
  const schema = useMemo(() => {
    const fields = form.fields.filter((field) =>
      visibleKeys.has(getFieldKey(field)),
    );

    return buildFormSchema({ ...form, fields });
  }, [form, visibleKeys]);

  const setValue = useCallback(
    (key: string, value: ChangeValue) => {
      dispatch({
        type: 'change',
        key,
        value,
      });

      // Remove errors belonging to hidden fields.
      const errorsForVisible: Record<string, string | undefined> = {};

      for (const errorKey of Object.keys(state.errors)) {
        if (visibleKeys.has(errorKey)) {
          errorsForVisible[errorKey] = state.errors[errorKey];
        }
      }

      const shouldValidate =
        state.touched[key] === true ||
        state.submitCount > 0;

      if (!shouldValidate) {
        dispatch({
          type: 'setErrors',
          errors: errorsForVisible,
        });

        return;
      }

      const fieldSchema = schema.shape[key];
      const result = fieldSchema?.safeParse(value);

      dispatch({
        type: 'setErrors',
        errors: {
          ...errorsForVisible,
          [key]:
            result?.success === false
              ? result.error.issues[0]?.message
              : undefined,
        },
      });
    },
    [
      schema,
      visibleKeys,
      state.errors,
      state.submitCount,
      state.touched,
    ],
  );

  const blurField = useCallback(
    (key: string) => {
      dispatch({
        type: 'blur',
        key,
      });

      const result = schema.safeParse(state.values);

      const errorsByField = result.success
        ? undefined
        : issuesByField(result.error);

      const message = errorsByField?.get(key)?.[0];

      if (message === undefined && errorsByField === undefined) {
        return;
      }

      dispatch({
        type: 'setErrors',
        errors: {
          ...state.errors,
          [key]: message,
        },
      });
    },
    [
      schema,
      state.errors,
      state.values,
    ],
  );

  const handleSubmit = useCallback(
    (onValid: (data: FormValues) => void) => {
      dispatch({
        type: 'submit',
      });
 const result = schema.safeParse(state.values);

      if (result.success) {
        dispatch({
          type: 'setErrors',
          errors: {},
        });

        // Preserve values of hidden fields.
        const data: FormValues = {
          ...state.values,
          ...(result.data as FormValues),
        };

        onValid(data);
        return;
      }

      const errors: Record<string, string | undefined> = {};

      for (const [key, messages] of issuesByField(result.error)) {
        errors[key] = messages[0];
      }

      dispatch({
        type: 'setErrors',
        errors,
      });
    },
    [
      schema,
      state.values,
    ],
  );

  const reset = useCallback(
    (values?: FormValues) => {
      dispatch({
        type: 'reset',
        values: values ?? initialValues,
      });
    },
    [initialValues],
  );

  return {
    values: state.values,
    errors: state.errors,
    touched: state.touched,
    visibleKeys,
    setValue,
    blurField,
    handleSubmit,
    reset,
  };
}