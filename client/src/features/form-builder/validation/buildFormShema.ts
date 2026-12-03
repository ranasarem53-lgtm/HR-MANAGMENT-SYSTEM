 import { z } from 'zod';

import type {
FieldDefinition,
FormValues,
} from '../types/field';

/**

* Apply string length constraints.
  */
  function withLengthRules(
  field: FieldDefinition,
  schema: z.ZodString,
  ): z.ZodString {
  let result = schema;

if (field.minLength !== undefined) {
result = result.min(
field.minLength,
"Minimum length is ${field.minLength}",
);
}

if (field.maxLength !== undefined) {
result = result.max(
field.maxLength,
"Maximum length is ${field.maxLength}",
);
}

if (field.pattern) {
try {
result = result.regex(
new RegExp(field.pattern),
'Invalid format',
);
} catch {
throw new Error(`
"Invalid validation pattern for field "${field.id}"",`
);
}
}

return result;
}

/**

* Build a schema for optional text fields.
  */
  function optionalText(
  field: FieldDefinition,
  ): z.ZodType<string> {
  return z.union([
  z.literal(''),
  withLengthRules(field, z.string()),
  ]);
  }

/**

* Build a schema for required text fields.
  */
  function requiredText(
  field: FieldDefinition,
  ): z.ZodType<string> {
  const effectiveMin =
  field.minLength !== undefined
  ? Math.max(1, field.minLength)
  : 1;

return withLengthRules(
{ ...field, minLength: effectiveMin },
z.string().min(1, 'This field is required'),
);
}

/**

* Validate that a select/radio value belongs to its options.
  */
function optionValueSchema(
    options: Extract<
      FieldDefinition,
      { type: 'select' | 'radio' }
    >['options'],
  ): z.ZodType<string | number> {
    return z
      .union([z.string(), z.number()])
      .refine(
        (value) =>
          options.some(
            (option) =>
              !option.disabled && option.value === value,
          ),
        {
          message: 'Please select a valid option.',
        },
      );
  }


/**

* Build an email schema.
  */
  function emailSchema(
  field: Extract<FieldDefinition, { type: 'email' }>,
  ): z.ZodType<string> {
  let schema = z.email();

if (
field.allowedDomains &&
field.allowedDomains.length > 0
) {
schema = schema.refine(
(email) => {
const domain = email.split('@')[1]?.toLowerCase();

    return field.allowedDomains?.some(
      (allowed) =>
        allowed.toLowerCase() === domain,
    ) ?? false;
  },
  {
    message: 'Email domain is not allowed',
  },
);

}

return schema;
}

/**

* Build validation schema for one field.
  */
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
  schema = schema.int('Must be an integer');
  }
  
  if (field.min !== undefined) {
  schema = schema.min(
  field.min,
  "Minimum value is ${field.min}",
  );
  }
  
  if (field.max !== undefined) {
  schema = schema.max(
  field.max,
  "Maximum value is ${field.max}",
  );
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
  
  case 'select': {
  const allowed = optionValueSchema(field.options);
  
  if (field.required && !field.allowEmpty) {
  return allowed;
  }
  
  return z.union([
  z.literal(''),
  allowed,
  z.undefined(),
  ]);
  }
  
  case 'radio': {
  const allowed = optionValueSchema(field.options);
  
  return field.required
  ? allowed
  : z.union([
  z.literal(''),
  allowed,
  z.undefined(),
  ]);
  }
  
  case 'checkbox': {
  return field.required
  ? z.literal(true, {
  error: 'This field is required',
  })
  : z.boolean();
  }
  
  default: {
  throw new Error(
  "Unhandled field type: ${JSON.stringify(exhaustive)}",
  );
  }
  }
  }

/**

* Build a schema for the complete form.
  */
  export function buildFormSchema(
  fields: FieldDefinition[],
  ) {
  const shape: Record<string, z.ZodType<unknown>> = {};
for (const field of fields) {
shape[field.name ?? field.id] =
buildFieldSchema(field);
}

return z.object(shape);
}

/**

* Group Zod issues by field name.
  */
  export function issuesByField(
  error: z.ZodError,
  ): Map<string, string[]> {
  const result = new Map<string, string[]>();

for (const issue of error.issues) {
const fieldName = String(issue.path[0] ?? '');

if (!fieldName) continue;

const messages = result.get(fieldName) ?? [];
messages.push(issue.message);

result.set(fieldName, messages);

}

return result;
}

/**

* Validate values against a form definition.
  */
  export function validateFormValues(
  fields: FieldDefinition[],
  values: FormValues,
  ) {
  const schema = buildFormSchema(fields);
  return schema.safeParse(values);
  }