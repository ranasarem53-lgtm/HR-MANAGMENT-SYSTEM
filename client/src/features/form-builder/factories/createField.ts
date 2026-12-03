/**
 * Generic field factory.
 *
 * Returns a precisely-typed FieldDefinition variant via `Extract` on the
 * discriminated union, so `createField('select')` is a SelectField.
 */
import type { FieldType } from '../types/field';
import { FIELD_REGISTRY } from '../registry/fieldRegistry';

/** The variant of FieldDefinition matching widget kind T (single source: registry). */
export type { FieldOf } from '../registry/fieldRegistry';
import type { FieldOf } from '../registry/fieldRegistry';

/** Injectable id generator (defaults to crypto.randomUUID). */
export type IdGenerator = () => string;

/** Overrides: any base property plus the variant's own optional props. */
export type FieldOverrides<T extends FieldType> = Partial<Omit<FieldOf<T>, 'type'>>;

/** Slug fragment per field kind, used to derive a default `name`. */
const NAME_FRAGMENTS: Record<FieldType, string> = {
  text: 'text',
  email: 'email',
  password: 'password',
  number: 'number',
  date: 'date',
  textarea: 'textarea',
  select: 'select',
  radio: 'radio',
  checkbox: 'checkbox',
};

/**
 * Deterministic name suffix derived purely from the id (no Date.now).
 * Uniqueness of `name` within one form is handled later by the
 * "add field" flow, not here.
 */
function nameSuffix(id: string): string {
  const slug = id.replace(/[^a-zA-Z0-9]/g, '');
  return slug.slice(-8);
}

/**
 * Create a fully-formed field definition of widget kind `type`.
 *
 * @param type        Widget discriminator.
 * @param overrides   User-supplied values; they always win over defaults.
 * @param idGenerator Optional injectable unique-id generator.
 */
export function createField<T extends FieldType>(
  type: T,
  overrides?: FieldOverrides<T>,
  idGenerator?: IdGenerator,
): FieldOf<T> & { name: string } {
  const entry = FIELD_REGISTRY[type];
  const id = (idGenerator ?? defaultId)();
  const name = overrides?.name ?? `${NAME_FRAGMENTS[type]}_${nameSuffix(id)}`;

  const field = {
    type,
    id,
    label: entry.label,
    name,
    ...entry.createDefaults(),
    ...overrides,
  } as FieldOf<T> & { name: string };

  return field;
}

function defaultId(): string {
  return crypto.randomUUID();
}
