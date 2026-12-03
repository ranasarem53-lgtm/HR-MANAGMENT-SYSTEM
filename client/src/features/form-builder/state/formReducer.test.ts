/** Unit tests for the pure form reducer — no React, no schema knowledge. */
import { describe, expect, it } from 'vitest';
import { createInitialState } from './createInitialState';
import { formReducer } from './formReducer';

const initial = createInitialState({ name: 'Ada', agree: false });

describe('formReducer immutability', () => {
  it('never mutates the previous state object', () => {
    const valuesBefore = { ...initial.values };
    const next = formReducer(initial, { type: 'change', key: 'name', value: 'Byron' });

    expect(next).not.toBe(initial);
    expect(initial.values).toEqual(valuesBefore);
    expect(next.values.name).toBe('Byron');
  });
});

describe('formReducer transitions', () => {
  it('change: updates only the given key', () => {
    const next = formReducer(initial, { type: 'change', key: 'agree', value: true });
    expect(next.values).toEqual({ name: 'Ada', agree: true });
    expect(next.errors).toBe(initial.errors);
    expect(next.submitCount).toBe(0);
  });

  it('blur: marks touched once, and does not clear errors (hook concern)', () => {
    const withError = createInitialState(initial.values);
    withError.errors = { name: 'too short' };

    const blurred = formReducer(withError, { type: 'blur', key: 'name' });
    expect(blurred.touched.name).toBe(true);
    expect(blurred.errors.name).toBe('too short');

    const again = formReducer(blurred, { type: 'blur', key: 'name' });
    expect(again).toBe(blurred); // idempotent blur
  });

  it('setErrors: replaces the error payload', () => {
    const next = formReducer(initial, { type: 'setErrors', errors: { name: undefined } });
    expect(next.errors).toEqual({ name: undefined });
    expect(next.values).toBe(initial.values);
  });

  it('submit: marks everything touched and increments submitCount', () => {
    const next = formReducer(initial, { type: 'submit' });
    expect(next.touched).toEqual({ name: true, agree: true });
    expect(next.submitCount).toBe(1);

    const again = formReducer(next, { type: 'submit' });
    expect(again.submitCount).toBe(2);
  });

  it('reset: restores the given values and clears touched/errors/submitCount', () => {
    const changed = formReducer(
      formReducer(formReducer(initial, { type: 'change', key: 'name', value: 'X' }), {
        type: 'submit',
      }),
      { type: 'setErrors', errors: { name: 'bad' } },
    );

    const restored = formReducer(changed, { type: 'reset', values: initial.values });
    expect(restored.values).toEqual(initial.values);
    expect(restored.errors).toEqual({});
    expect(restored.touched).toEqual({});
    expect(restored.submitCount).toBe(0);
  });
});
