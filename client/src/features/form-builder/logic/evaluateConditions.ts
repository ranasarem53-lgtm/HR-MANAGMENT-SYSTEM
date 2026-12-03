import type { FormValues } from '../types/field';
import type {
  ConditionalConfig,
  ConditionalRule,
} from './conditionalTypes';

function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) {
    return true;
  }

  if (typeof value === 'string') {
    return value.trim() === '';
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

function evaluateRule(
  rule: ConditionalRule,
  values: FormValues,
): boolean {
  const actualValue = values[rule.fieldId];

  switch (rule.operator) {
    case 'equals':
      return actualValue === rule.value;

    case 'notEquals':
      return actualValue !== rule.value;

    case 'contains':
      if (typeof actualValue === 'string') {
        return actualValue.includes(String(rule.value ?? ''));
      }

      if (Array.isArray(actualValue)) {
        return actualValue.includes(rule.value);
      }

      return false;

    case 'isEmpty':
      return isEmpty(actualValue);

    case 'isNotEmpty':
      return !isEmpty(actualValue);

    default:
      return false;
  }
}

export function evaluateConditions(
  config: ConditionalConfig | undefined,
  values: FormValues,
): boolean {
  if (!config || config.rules.length === 0) {
    return true;
  }

  const results = config.rules.map((rule) =>
    evaluateRule(rule, values),
  );

  const matches =
    config.match === 'all'
      ? results.every(Boolean)
      : results.some(Boolean);

  return config.action === 'show' ? matches : !matches;
}