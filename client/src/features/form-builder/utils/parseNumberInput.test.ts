/** Unit tests for parseNumberInput (pure helper, no schema knowledge). */
import { describe, expect, it } from 'vitest';
import { parseNumberInput } from './parseNumberInput';

describe('parseNumberInput', () => {
  it('maps empty/whitespace text to undefined (optional fields pass)', () => {
    expect(parseNumberInput('')).toBeUndefined();
    expect(parseNumberInput('   ')).toBeUndefined();
  });

  it('parses finite numeric text to number', () => {
    expect(parseNumberInput('42')).toBe(42);
    expect(parseNumberInput('-7.5')).toBe(-7.5);
    expect(parseNumberInput(' 8 ')).toBe(8);
    expect(parseNumberInput('1e3')).toBe(1000);
  });

  it('keeps non-numeric text as string so Zod reports a type error', () => {
    expect(parseNumberInput('abc')).toBe('abc');
    expect(parseNumberInput('12,5')).toBe('12,5');
  });

  it('never returns NaN for garbage input', () => {
    const out = parseNumberInput('not-a-number');
    expect(Number.isNaN(out)).toBe(false);
    expect(out).toBe('not-a-number');
  });
});
