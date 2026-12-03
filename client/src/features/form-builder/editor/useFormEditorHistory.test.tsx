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
  return renderHook(() => useFormEditor(initial, { now: () => 'T' + ++n }));
}

describe('useFormEditor undo/redo', () => {
  it('starts with nothing to undo or redo', () => {
    const { result } = setup();
    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);
  });

  it('undo reverts the last change and redo restores it', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('text');
    });
    expect(result.current.form.fields).toHaveLength(1);
    expect(result.current.canUndo).toBe(true);

    act(() => {
      result.current.undo();
    });
    expect(result.current.form.fields).toHaveLength(0);
    expect(result.current.canRedo).toBe(true);

    act(() => {
      result.current.redo();
    });
    expect(result.current.form.fields).toHaveLength(1);
    expect(result.current.canRedo).toBe(false);
  });

  it('a new edit after undo clears the redo path', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('text');
    });
    act(() => {
      result.current.undo();
    });
    act(() => {
      result.current.setTitle('Other');
    });
    expect(result.current.canRedo).toBe(false);
  });

  it('a no-op edit does not create a history entry', () => {
    const { result } = setup();
    act(() => {
      result.current.removeField('does-not-exist');
    });
    expect(result.current.canUndo).toBe(false);
  });

  it('replaceForm can be undone', () => {
    const { result } = setup();
    const other: FormDefinition = { ...initial, title: 'Imported' };
    act(() => {
      result.current.replaceForm(other);
    });
    expect(result.current.form.title).toBe('Imported');
    act(() => {
      result.current.undo();
    });
    expect(result.current.form.title).toBe('Form');
  });
});