import { describe, expect, it } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { parseForm, serializeForm } from './serializeForm';

describe('serializeForm', () => {
  it('returns valid, two-space indented JSON', () => {
    const text = serializeForm(sampleForm);
    expect(() => JSON.parse(text)).not.toThrow();
    expect(text).toContain('\n  "id"');
  });

  it('round-trips: parseForm(serializeForm(form)) equals the original', () => {
    const result = parseForm(serializeForm(sampleForm));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.form).toEqual(sampleForm);
    }
  });
});

describe('parseForm', () => {
  it('returns ok:false with a readable error for text that is not JSON', () => {
    const result = parseForm('this is not json');
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]?.length ?? 0).toBeGreaterThan(0);
    }
  });

  it('returns ok:false with path and message for valid JSON of the wrong shape', () => {
    const broken = {
      ...sampleForm,
      fields: sampleForm.fields.map((f, i) => (i === 0 ? { ...f, label: '' } : f)),
    };
    const result = parseForm(JSON.stringify(broken));
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.errors.length).toBeGreaterThan(0);
      for (const line of result.errors) {
        expect(line.length).toBeGreaterThan(0);
      }
      expect(result.errors.some((line) => line.includes('fields.0.label'))).toBe(true);
    }
  });

  it('returns ok:false for JSON values that are not objects', () => {
    for (const text of ['[]', '5', 'null']) {
      const result = parseForm(text);
      expect(result.ok, 'input: ' + text).toBe(false);
    }
  });
});