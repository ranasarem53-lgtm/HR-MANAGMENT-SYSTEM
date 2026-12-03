/**

* Derive a Zod schema for a single FieldDefinition.
* Pure data -> schema mapping, no React.
  */

import { z } from 'zod';
import type { FieldDefinition, SelectOption } from '../types/field';

function withLengthRules(
field: FieldDefinition,
schema: z.ZodString,
): z.ZodString {
let result = schema;

if (field.minLength !== undefined) {
result = result.min(field.minLength);
}

if (field.maxLength !== undefined) {
result = result.max(field.maxLength);
}

return result;
}

function optionalText(field: FieldDefinition): z.ZodType<string> {
return z.union([
z.literal(''),
withLengthRules(field, z.string()),
]);
}

function requiredText(field: FieldDefinition): z.ZodType<string> {
const effectiveMin =
field.minLength !== undefined
? Math.max(1, field.minLength)
: 1;

return withLengthRules(
{ ...field, minLength: effectiveMin },
z.string(),
);
}

function optionValueSchema(
options: SelectOption[],
): z.ZodType<string | number> {
return z.union([z.string(), z.number()]).refine(
(value) =>
options.some((option) => option.value === value),
{
message: 'Please select a valid option',
},
);
}

function emailSchema(
field: Extract<FieldDefinition, { type: 'email' }>,
): z.ZodType<string> {
let schema = z.email();

if (field.allowedDomains && field.allowedDomains.length > 0) {
schema = schema.refine((email) => {
const domain = email.split('@')[1]?.toLowerCase();

  return field.allowedDomains?.some(
    (allowed) => allowed.toLowerCase() === domain,
  ) ?? false;
}, {
  message: 'Email domain is not allowed',
});

}

return schema;
}

export function buildFieldSchema(
field: FieldDefinition,
): z.ZodType<unknown> {
switch (field.type) {
case 'text':
case 'textarea':
case 'password': {
return field.required
? requiredText(field)
: optionalText(field);
}

case 'email': {
  const email = emailSchema(field);

  return field.required
    ? email
    : z.union([z.literal(''), email]);
}

case 'number': {
  let schema = z.number();

  if (field.integerOnly) {
    schema = schema.int();
  }

  if (field.min !== undefined) {
    schema = schema.min(field.min);
  }

  if (field.max !== undefined) {
    schema = schema.max(field.max);
  }

  return field.required
    ? schema
    : z.union([schema, z.undefined()]);
}

case 'date': {
  const schema = z.iso.date();

  return field.required
    ? schema
    : z.union([z.literal(''), schema]);
}

case 'select':
case 'radio': {
  const allowed = optionValueSchema(field.options);

  if (
    field.required &&
    (field.type === 'radio' || !field.allowEmpty)
  ) {
    return allowed;
  }

  return z.union([z.literal(''), allowed]);
}

case 'checkbox': {
  return field.required
    ? z.literal(true)
    : z.boolean();
}

default: {
  throw new Error('Unhandled field type');
}

}
}
