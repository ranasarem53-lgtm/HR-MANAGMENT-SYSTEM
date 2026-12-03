// @vitest-environment jsdom
/**
 * Unit tests for useFormState — pure hook tests, no UI rendering.
 * Uses renderHook from @testing-library/react; jsdom is only the runtime.
 */
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { FormDefinition } from '../types/field';
import { useFormState } from './useFormState';

function definition(fields: FormDefinition['fields']): FormDefinition {
  const now = '2026-01-01T00:00:00.000Z';
  return {
    id: 'test-form',
    title: 'Test form',
    fields,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

const form = definition([
  { id: 'f-name', type: 'text', label: 'Name', name: 'name', required: true, minLength: 2 },
  { id: 'f-age', type: 'number', label: 'Age', name: 'age', required: true, min: 0 },
  { id: 'f-agree', type: 'checkbox', label: 'Agree', name: 'agree', required: true },
]);

function render() {
  return renderHook(() => useFormState(form));
}

describe('useFormState', () => {
  it('validates everything on submit; invalid submit calls no onValid', () => {
    const onValid = vi.fn();
    const { result } = render();

    act(() => result.current.handleSubmit(onValid));

    expect(onValid).not.toHaveBeenCalled();
    expect(result.current.errors).not.toEqual({});
  });

  it('valid submit calls onValid with the parsed data and clears errors', () => {
    const onValid = vi.fn();
    const { result } = render();

    act(() => {
      result.current.setValue('name', 'Ada');
      result.current.setValue('age', 36);
      result.current.setValue('agree', true);
    });
    act(() => result.current.handleSubmit(onValid));

    expect(onValid).toHaveBeenCalledWith({ name: 'Ada', age: 36, agree: true });
    expect(result.current.errors).toEqual({});
  });

  it('blurField surfaces only that key\'s own error', () => {
    const { result } = render();

    act(() => result.current.blurField('name'));

    expect(result.current.touched.name).toBe(true);
    expect(Object.keys(result.current.errors)).toEqual(['name']);
  });

  it('setValue on a touched field re-validates that key and clears its error', () => {
    const { result } = render();

    act(() => result.current.blurField('name'));
    expect(result.current.errors.name).not.toBeUndefined();

    act(() => result.current.setValue('name', 'Ada'));
    expect(result.current.errors.name).toBeUndefined();
  });

  it('reset restores the initial values and clears touched/errors/submitCount', () => {
    const { result } = render();

    act(() => {
      result.current.setValue('name', 'Byron');
      result.current.setValue('age', 42);
      result.current.setValue('agree', true);
    });
    act(() => result.current.reset());

    expect(result.current.values).toEqual({ name: '', age: undefined, agree: false });
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
  });

  it('reset with explicit values restores those values', () => {
    const { result } = render();

    act(() => result.current.reset({ name: 'Ada', age: 36, agree: true }));
    expect(result.current.values).toEqual({ name: 'Ada', age: 36, agree: true });
  });
});
