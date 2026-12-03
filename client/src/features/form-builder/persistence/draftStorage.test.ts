import { describe, expect, it } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { clearDraft, loadDraft, saveDraft } from './draftStorage';

interface FakeStorage {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

/** Minimal fake storage implementing only the Storage surface we need. */
function fakeStorage(initial: { [key: string]: string } = {}): FakeStorage {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => (map.has(key) ? (map.get(key) as string) : null),
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
    removeItem: (key: string) => {
      map.delete(key);
    },
  };
}

describe('draftStorage', () => {
  it('saveDraft then loadDraft returns an equal form', () => {
    const storage = fakeStorage();
    expect(saveDraft(storage as unknown as Storage, sampleForm)).toBe(true);
    expect(loadDraft(storage as unknown as Storage)).toEqual(sampleForm);
  });

  it('loadDraft returns null when nothing is saved', () => {
    expect(loadDraft(fakeStorage() as unknown as Storage)).toBeNull();
  });

  it('loadDraft returns null for corrupt text or wrong shape (no throw)', () => {
    const corrupt = fakeStorage({ 'form-builder:draft:v1': 'not json at all' });
    expect(loadDraft(corrupt as unknown as Storage)).toBeNull();

    const wrongShape = fakeStorage({
      'form-builder:draft:v1': JSON.stringify({ id: 'x', title: 'no fields' }),
    });
    expect(loadDraft(wrongShape as unknown as Storage)).toBeNull();
  });

  it('saveDraft returns false and does not throw when setItem throws', () => {
    const full = fakeStorage();
    full.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(saveDraft(full as unknown as Storage, sampleForm)).toBe(false);
  });

  it('clearDraft removes the draft', () => {
    const storage = fakeStorage();
    saveDraft(storage as unknown as Storage, sampleForm);
    clearDraft(storage as unknown as Storage);
    expect(loadDraft(storage as unknown as Storage)).toBeNull();
  });
});
