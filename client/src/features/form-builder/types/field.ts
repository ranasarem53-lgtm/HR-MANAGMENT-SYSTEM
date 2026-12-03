/**
 * Form-builder core types — TypeScript Strict, no `any`.
 *
 * Field definitions are a discriminated union on `type`. The old
 * `[key: string]: any` index signatures are replaced by the JSON-typed
 * `meta` property so the definition stays storable as plain JSON data
 * without losing type-safety.
 */
/** Breakpoints supported by the form grid layout. */
export type GridBreakpoint = 'base' | 'tablet' | 'desktop';
import type { ConditionalConfig } from '../logic/conditionalTypes';
/** Grid settings for one breakpoint of the form layout. */
export interface GridBreakpointSettings {
  /** Number of columns the form grid uses at this breakpoint (1-12). */
  columns: number;
  /** Column gap in px (0-48). */
  columnGap: number;
  /** Row gap in px (0-48). */
  rowGap: number;
}

/** Global, reusable grid layout settings stored on the FormDefinition. */
export interface FormGridLayout {
  /** Settings per responsive breakpoint. */
  base: GridBreakpointSettings;
  tablet?: GridBreakpointSettings;
  desktop?: GridBreakpointSettings;
}

/** Layout settings for a single field inside the form grid. */
export interface FieldGridLayout {
  /** Number of grid columns this field spans. */
  base?: number;
  tablet?: number;
  desktop?: number;

  /** Legacy compatibility for existing field definitions. */
  colSpan?: number;
}

/** JSON-serializable record (replacement for `[key: string]: any`). */
export interface JsonRecord {
  [key: string]: JsonValue;
}

/** JSON-serializable value: primitive, array, or nested record. */
export type JsonValue = string | number | boolean | null | JsonValue[] | JsonRecord;

/** The widget kinds supported by the rendering/validation stages. */
export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'date'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'textarea';

/** One option of a select/radio field. `value` is the stored value. */
export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

/** Properties shared by every field variant (strict — no `any` index). */
export interface BaseField {
  id: string;
  /**
   * Widget kind. Optional on the base so plain `BaseField` values (tests and
   * helpers that only need id/name) stay constructible, while each FormField
   * variant keeps its required literal type for discriminated-union narrowing.
   */
  type?: FieldType;
  name?: string;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  readOnly?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  schemaVersion?: number;
  layout?: FieldGridLayout;
  /** Authoring-stage extras, JSON-serializable only (no `any` index). */
  meta?: JsonRecord;
  /** Explicit initial value (JSON primitive). */
  defaultValue?: JsonValue;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  condition?: ConditionalConfig;
}

export interface TextField extends BaseField {
  type: 'text';
  inputMode?: string;
}

export interface EmailField extends BaseField {
  type: 'email';
  inputMode?: string;
  /** Restrict accepted addresses to these domains (validation concern). */
  allowedDomains?: string[];
}

export interface PasswordField extends BaseField {
  type: 'password';
}

export interface NumberField extends BaseField {
  type: 'number';
  step?: number;
  integerOnly?: boolean;
}

export interface DateField extends BaseField {
  type: 'date';
}

export interface TextareaField extends BaseField {
  type: 'textarea';
  rows?: number;
}

export interface SelectField extends BaseField {
  type: 'select';
  options: SelectOption[];
  allowEmpty?: boolean;
}

export interface RadioField extends BaseField {
  type: 'radio';
  options: SelectOption[];
}

export interface CheckboxField extends BaseField {
  type: 'checkbox';
  /** HTML value attribute of the checkbox control. */
  checkedValue?: string;
}

/** Discriminated union over `type` — exhaustive per FieldType. */
export type FormField =
  | TextField
  | EmailField
  | PasswordField
  | NumberField
  | DateField
  | SelectField
  | RadioField
  | CheckboxField
  | TextareaField;

/** Alias kept for backwards compatibility with existing imports. */
export type FieldDefinition = FormField;

/** A persisted FormDefinition (JSON-serializable at rest). */
export interface FormDefinition {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  createdAt?: string | Date;
  updatedAt?: string | Date;
  schemaVersion?: number;
  /** Global grid layout of the form (optional; forms without it render stacked). */
  gridLayout?: FormGridLayout;
  /** Authoring-stage extras, JSON-serializable only. */
  meta?: JsonRecord;
}

/** Runtime form values (JSON-shaped, validated at the edges by Zod). */
export type FormValues = Record<string, JsonValue | undefined>;
