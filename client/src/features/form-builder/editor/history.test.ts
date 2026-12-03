import { describe, expect, it } from 'vitest';
import {
  HISTORY_LIMIT,
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redo,
  undo,
} from './history';

describe('history', () => {
  it('starts with an empty past and future', () => {
    const h = createHistory('a');
    expect(h).toEqual({ past: [], present: 'a', future: [] });
    expect(canUndo(h)).toBe(false);
    expect(canRedo(h)).toBe(false);
  });

  it('push records the previous value and clears the future', () => {
    const h = pushHistory(createHistory('a'), 'b');
    expect(h).toEqual({ past: ['a'], present: 'b', future: [] });
  });

  it('pushing the same value returns the same object', () => {
    const h = createHistory('a');
    expect(pushHistory(h, 'a')).toBe(h);
  });

  it('undo and redo move through the values', () => {
    let h = pushHistory(pushHistory(createHistory('a'), 'b'), 'c');
    h = undo(h);
    expect(h.present).toBe('b');
    h = undo(h);
    expect(h.present).toBe('a');
    h = redo(h);
    expect(h.present).toBe('b');
    expect(canRedo(h)).toBe(true);
  });

  it('undo with no past and redo with no future return the same object', () => {
    const h = createHistory('a');
    expect(undo(h)).toBe(h);
    expect(redo(h)).toBe(h);
  });

  it('a new push after undo clears the redo path', () => {
    let h = pushHistory(pushHistory(createHistory('a'), 'b'), 'c');
    h = undo(h);
    h = pushHistory(h, 'x');
    expect(h.present).toBe('x');
    expect(canRedo(h)).toBe(false);
  });

  it('keeps at most HISTORY_LIMIT past entries', () => {
    let h = createHistory(0);
    for (let i = 1; i <= HISTORY_LIMIT + 5; i++) {
      h = pushHistory(h, i);
    }
    expect(h.past.length).toBe(HISTORY_LIMIT);
    expect(h.past[0]).toBe(5);
  });

  it('does not mutate the previous history', () => {
    const h = pushHistory(createHistory('a'), 'b');
    const snapshot = JSON.stringify(h);
    undo(h);
    pushHistory(h, 'c');
    expect(JSON.stringify(h)).toBe(snapshot);
  });
});
