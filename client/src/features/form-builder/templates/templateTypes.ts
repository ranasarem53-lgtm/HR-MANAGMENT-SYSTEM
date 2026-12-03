/**
 * Template system core types.
 *
 * A TemplateDefinition is an authored blueprint, kept separate from
 * FormDefinition: it carries no runtime identity (no field ids, no form
 * id, no timestamps). `createFormFromTemplate` turns it into a fully
 * formed, independent FormDefinition — a strict, compatible subset/superset
 * relationship with the existing FormField union, so any template field is
 * a valid form field without changing the existing types.
 */
import type {
  FieldDefinition,
  FormDefinition,
  GridBreakpointSettings,
  FormGridLayout,
} from '../types/field';

/**
 * A template field: a FieldDefinition without runtime identity.
 * `id` and `name` are supplied (fresh) when the form is instantiated.
 */
/**
 * Omit that distributes over the FormField union: plain `Omit` on a union
 * collapses to the intersection of keys, which would drop variant-specific
 * props (`rows`, `integerOnly`, `allowEmpty`, ...). Distributing keeps each
 * variant's own optional props intact.
 */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

/**
 * A template field: a FieldDefinition without runtime identity.
 * `id` and `name` are supplied (fresh) when the form is instantiated.
 */
export type TemplateField = DistributiveOmit<FieldDefinition, 'id' | 'name'>;

/**
 * A reusable form blueprint. Independent of FormDefinition on purpose:
 * templates are code/authored data, never runtime-mutated. Only layout
 * fields exist on both (shared GridBreakpointSettings alias for clarity).
 */
export interface TemplateDefinition {
  /** Stable, human-readable template key ('contact-form', ...). */
  id: string;
  title: string;
  description?: string;
  fields: TemplateField[];
  /** Optional grid layout; per-breakpoint settings reuse the shared type. */
  gridLayout?: {
    base: GridBreakpointSettings;
    tablet?: GridBreakpointSettings;
    desktop?: GridBreakpointSettings;
  };
}

/** Narrower alias so call sites can express intent without new types. */
export type TemplateGridLayout = FormGridLayout;

/** Options for creating a form from a template. */
export interface CreateFromTemplateOptions {
  /** Injectable unique-id generator (defaults to crypto.randomUUID). */
  idGenerator?: () => string;
}

/**
 * Instantiate a template: fresh field ids/names (plus remapped rule
 * fieldIds and layout-independent deep copies), a fresh form id, and
 * current timestamps. The template itself is never mutated, and mutating
 * the result can never touch the template (deep field copies).
 */
export function createFormFromTemplate(
  template: TemplateDefinition,
  options: CreateFromTemplateOptions = {},
): FormDefinition {
  const nextId = options.idGenerator ?? defaultId;
  const now = new Date().toISOString();

  // The form id is drawn first, then one id per field in template order
  // (so an injected generator yields form.id === 1st call, fields after).
  const formId = nextId();

  // Pass 1: fresh field ids and names (deep-copied from the template).
  const fields = template.fields.map((field) => {
    const id = nextId();
    return {
      ...structuredClone(field),
      id,
      name: `${field.type}_${nameSuffix(id)}`,
    } as FieldDefinition;
  });

  // Pass 2: remap conditional-rule fieldIds from template field
  // references onto the freshly generated field ids. Template fields may
  // reference each other via their template `key` slot which we support
  // through the optional `meta.templateKey` marker set by template
  // authors. Simple positional fallback: rules referencing a fieldId that
  // no longer exists are dropped only when unresolvable.
  const keyToNewId = new Map<string, string>();

  template.fields.forEach((field, index) => {
    const marker = field.meta?.['templateKey'];
    if (typeof marker === 'string') {
      keyToNewId.set(marker, fields[index]?.id ?? '');
    }
  });

  for (const field of fields) {
    if (!field.condition) continue;

    field.condition = {
      ...structuredClone(field.condition),
      rules: field.condition.rules.map((rule) => ({
        ...rule,
        fieldId: keyToNewId.get(rule.fieldId) ?? rule.fieldId,
      })),
    };
  }

  return {
    id: formId,
    title: template.title,
    ...(template.description !== undefined
      ? { description: template.description }
      : {}),
    fields,
    ...(template.gridLayout !== undefined
      ? { gridLayout: structuredClone(template.gridLayout) }
      : {}),
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

function nameSuffix(id: string): string {
  const slug = id.replace(/[^a-zA-Z0-9]/g, '');
  return slug.slice(-8);
}

function defaultId(): string {
  return crypto.randomUUID();
}
