import { describe, expect, it } from 'vitest';
import { getFieldKey } from './getFieldKey';

describe('getFieldKey', () => {
  it('returns name when present', () => {
    expect(getFieldKey({ id: 'abc', type: 'text', label: 'L', name: 'custom' })).toBe('custom');
  });

  it('falls back to id when name is absent', () => {
    expect(getFieldKey({ id: 'abc', type: 'text', label: 'L' })).toBe('abc');
  });
});
