import { describe, expect, it } from 'vitest';
import { evaluateConditions } from './evaluateConditions';
import type { ConditionalConfig } from './conditionalTypes';

describe('evaluateConditions', () => {
  const values = {
    gender: 'female',
    age: 25,
    name: 'Rana',
  };

  it('shows a field when the condition matches', () => {
    const config: ConditionalConfig = {
      action: 'show',
      match: 'all',
      rules: [
        {
          fieldId: 'gender',
          operator: 'equals',
          value: 'female',
        },
      ],
    };

    expect(evaluateConditions(config, values)).toBe(true);
  });

  it('hides a field when the condition does not match', () => {
    const config: ConditionalConfig = {
      action: 'show',
      match: 'all',
      rules: [
        {
          fieldId: 'gender',
          operator: 'equals',
          value: 'male',
        },
      ],
    };

    expect(evaluateConditions(config, values)).toBe(false);
  });

  it('supports multiple rules with any matching', () => {
    const config: ConditionalConfig = {
      action: 'show',
      match: 'any',
      rules: [
        {
          fieldId: 'gender',
          operator: 'equals',
          value: 'male',
        },
        {
          fieldId: 'name',
          operator: 'equals',
          value: 'Rana',
        },
      ],
    };

    expect(evaluateConditions(config, values)).toBe(true);
  });

  it('supports empty value checks', () => {
    const config: ConditionalConfig = {
      action: 'show',
      match: 'all',
      rules: [
        {
          fieldId: 'name',
          operator: 'isNotEmpty',
        },
      ],
    };

    expect(evaluateConditions(config, values)).toBe(true);
  });

  it('shows fields without conditions', () => {
    expect(evaluateConditions(undefined, values)).toBe(true);
  });
});