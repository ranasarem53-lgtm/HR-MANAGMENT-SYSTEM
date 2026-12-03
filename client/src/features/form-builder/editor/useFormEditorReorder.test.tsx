// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { FormDefinition } from '../types/field';
import { useFormEditor } from './useFormEditor';

const initial: FormDefinition = {
  id: 'form-1',
  title: 'Form',
  fields: [],
  createdAt: 'T0',
  updatedAt: 'T0',
  schemaVersion: 1,
};

function setup() {
  let n = 0;
  return renderHook(() =>
    useFormEditor(initial, { now: () => 'T' + ++n }),
  );
}

describe('useFormEditor.reorderField', () => {
  it('reorderField reorders the fields and stamps updatedAt', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('text');
    });
    act(() => {
      result.current.addField('email');
    });
    act(() => {
      result.current.addField('number');
    });

    act(() => {
      result.current.reorderField(result.current.form.fields[0]!.id, result.current.form.fields[2]!.id);
    });

    const types = result.current.form.fields.map((f) => f.type);
    expect(types).toEqual(['email', 'number', 'text']);
    expect(result.current.form.updatedAt).toBe('T4');
  });

  it('dropping on itself does not change updatedAt', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('text');
    });
    const id = result.current.form.fields[0]!.id;

    act(() => {
      result.current.reorderField(id, id);
    });

    expect(result.current.form.updatedAt).toBe('T1');
  });

  it('an unknown id does not change updatedAt', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('text');
    });

    act(() => {
      result.current.reorderField('zzz', result.current.form.fields[0]!.id);
    });

    expect(result.current.form.updatedAt).toBe('T1');
  });
});
