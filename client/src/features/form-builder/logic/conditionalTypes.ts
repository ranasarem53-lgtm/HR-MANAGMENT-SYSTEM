import type { JsonValue } from '../types/field';

export type ConditionOperator =
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'isEmpty'
  | 'isNotEmpty';

export interface ConditionalRule {
  fieldId: string;
  operator: ConditionOperator;
  value?: JsonValue;
}

export interface ConditionalConfig {
  action: 'show' | 'hide';
  rules: ConditionalRule[];
  match: 'all' | 'any';
}