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

function setup(idGenerator?: () => string) {
  let n = 0;
  return renderHook(() =>
    useFormEditor(initial, {
      now: () => 'T' + ++n,
      idGenerator,
    }),
  );
}

describe('useFormEditor', () => {
  it('addField appends a field of that type and stamps updatedAt', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('email');
    });
    expect(result.current.form.fields).toHaveLength(1);
    expect(result.current.form.fields[0]?.type).toBe('email');
    expect(result.current.form.updatedAt).toBe('T1');
  });

  it('addField makes field names unique', () => {
    const ids = ['id1-abcdefgh', 'id2-abcdefgh'];
    let i = 0;
    const { result } = setup(() => ids[i++] ?? 'id' + i + '-zzzzzzzz');
    act(() => {
      result.current.addField('text');
    });
    act(() => {
      result.current.addField('text');
    });
    const names = result.current.form.fields.map((f) => f.name);
    expect(names).toEqual(['text_abcdefgh', 'text_abcdefgh_2']);
  });

  it('updateField changes the field and stamps updatedAt', () => {
    const { result } = setup();
    let id = '';
    act(() => {
      id = result.current.addField('text');
    });
    act(() => {
      result.current.updateField(id, { label: 'Changed' });
    });
    expect(result.current.form.fields[0]?.label).toBe('Changed');
    expect(result.current.form.updatedAt).toBe('T2');
  });

  it('a no-op action does not change updatedAt', () => {
    const { result } = setup();
    act(() => {
      result.current.addField('text');
    });
    act(() => {
      result.current.removeField('does-not-exist');
    });
    expect(result.current.form.updatedAt).toBe('T1');
  });

  it('removeField removes the field', () => {
    const { result } = setup();
    let id = '';
    act(() => {
      id = result.current.addField('text');
    });
    act(() => {
      result.current.removeField(id);
    });
    expect(result.current.form.fields).toHaveLength(0);
  });

  it('moveField reorders fields', () => {
    const { result } = setup();
    let second = '';
    act(() => {
      result.current.addField('text');
    });
    act(() => {
      second = result.current.addField('email');
    });
    act(() => {
      result.current.moveField(second, 'up');
    });
    expect(result.current.form.fields[0]?.type).toBe('email');
    expect(result.current.form.fields[1]?.type).toBe('text');
  });

  it('setTitle changes the title', () => {
    const { result } = setup();
    act(() => {
      result.current.setTitle('Renamed');
    });
    expect(result.current.form.title).toBe('Renamed');
  });
});