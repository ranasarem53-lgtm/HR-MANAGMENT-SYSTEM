import type { FormDefinition } from '../types/field';

const SUPPORTED_FIELD_TYPES = [
'text',
'email',
'password',
'number',
'date',
'select',
'checkbox',
'radio',
'textarea',
];

function isFormDefinition(
value: unknown,
): value is FormDefinition {
if (
value === null ||
typeof value !== 'object' ||
Array.isArray(value)
) {
return false;
}

const form = value as Record<string, unknown>;

if (
typeof form.id !== 'string' ||
typeof form.title !== 'string' ||
!Array.isArray(form.fields) ||
form.gridLayout === null ||
typeof form.gridLayout !== 'object'
) {
return false;
}

const validFields = form.fields.every((field: unknown) => {
if (
field === null ||
typeof field !== 'object' ||
Array.isArray(field)
) {
return false;
}

const item = field as Record<string, unknown>;

return (
  typeof item.id === 'string' &&
  typeof item.type === 'string' &&
  SUPPORTED_FIELD_TYPES.includes(item.type) &&
  typeof item.label === 'string'
);

});

return validFields;
}

// Export a form definition as a downloadable JSON file.
export function exportFormToJson(
form: FormDefinition,
): void {
const json = JSON.stringify(form, null, 2);

const blob = new Blob([json], {
type: 'application/json',
});

const url = URL.createObjectURL(blob);
const link = document.createElement('a');

const safeName = form.title
.trim()
.replace(/[^a-z0-9-_]/gi, '-')
.toLowerCase();

link.href = url;
link.download = `${safeName || 'form'}.json`;

document.body.appendChild(link);
link.click();
document.body.removeChild(link);

window.setTimeout(() => {
URL.revokeObjectURL(url);
}, 1000);
}

// Import and validate a form definition from a JSON file.
export async function importFormFromJson(
file: File,
): Promise<FormDefinition> {
if (!file.name.toLowerCase().endsWith('.json')) {
throw new Error('Please select a JSON file.');
}

if (file.size === 0) {
throw new Error('The selected file is empty.');
}

const content = await file.text();

let parsed: unknown;

try {
parsed = JSON.parse(content);
} catch {
throw new Error(
'The selected file contains invalid JSON.',
);
}

if (!isFormDefinition(parsed)) {
throw new Error(
'The selected file is not a valid form definition.',
);
}

return {
...parsed,
id: crypto.randomUUID(),
fields: parsed.fields.map((field) => ({ ...field })),
};
}