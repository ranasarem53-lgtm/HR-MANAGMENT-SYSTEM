/**
 * Pure reducer for form state — no React, no schema knowledge.
 *
 * Invariants:
 *  - Never mutates the previous state (immutability).
 *  - `change` does NOT clear the error here; re-validation on change is
 *    a hook concern (useFormState decides when the key may be cleared).
 */
import type { FormValues, JsonValue } from '../types/field';

export interface FormState {
  values: FormValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean>;
  submitCount: number;
}

/** Values stored in form state are JSON-shaped (or explicitly unset). */
export type ChangeValue = JsonValue | undefined;

export type FormAction =
  | { type: 'change'; key: string; value: ChangeValue }
  | { type: 'blur'; key: string }
  | { type: 'setErrors'; errors: Record<string, string | undefined> }
  | { type: 'submit' }
  | { type: 'reset'; values: FormValues };

/** Pure transition: state + action -> next state (new object each time). */
export function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case 'change': {
      const values: FormValues = { ...state.values };
      values[action.key] = action.value;
      return { ...state, values };
    }

    case 'blur': {
      if (state.touched[action.key]) {
        return state;
      }
      return {
        ...state,
        touched: { ...state.touched, [action.key]: true },
      };
    }

    case 'setErrors': {
      return { ...state, errors: { ...action.errors } };
    }

    case 'submit': {
      const touched: Record<string, boolean> = {};
      for (const key of Object.keys(state.values)) {
        touched[key] = true;
      }
      return {
        ...state,
        touched,
        submitCount: state.submitCount + 1,
      };
    }

    case 'reset': {
      return {
        values: { ...action.values },
        errors: {},
        touched: {},
        submitCount: 0,
      };
    }
  }
}
