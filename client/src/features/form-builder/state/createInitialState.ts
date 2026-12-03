/** Initial form state factory — pure, no React. */
import type { FormValues } from '../types/field';
import type { FormState } from './formReducer';

/** (values) -> fresh FormState with no errors, nothing touched, submitCount 0. */
export function createInitialState(values: FormValues): FormState {
  return {
    values: { ...values },
    errors: {},
    touched: {},
    submitCount: 0,
  };
}
