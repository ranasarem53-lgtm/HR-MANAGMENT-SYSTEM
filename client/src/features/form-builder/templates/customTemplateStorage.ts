import type { FormDefinition } from '../types/field';
import type {
  TemplateDefinition,
  TemplateField,
} from './templateTypes';

const STORAGE_KEY = 'form-builder-custom-templates';

function readTemplates(): TemplateDefinition[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) return [];

    return parsed as TemplateDefinition[];
  } catch {
    return [];
  }
}

function writeTemplates(
  templates: TemplateDefinition[],
): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(templates),
  );
}

export function listCustomTemplates(): TemplateDefinition[] {
  return readTemplates().map((template) =>
    structuredClone(template),
  );
}

export function saveCustomTemplate(
  form: FormDefinition,
  title: string,
): TemplateDefinition {
  const cleanTitle = title.trim();

  if (!cleanTitle) {
    throw new Error('Template name is required.');
  }

  if (form.fields.length === 0) {
    throw new Error('Add at least one field before saving.');
  }

  const templates = readTemplates();

  const template: TemplateDefinition = {
    id: `custom-${crypto.randomUUID()}`,
    title: cleanTitle,
    description: 'Custom template',
    fields: form.fields.map((field) => {
      const {
        id: _id,
        name: _name,
        ...definition
      } = structuredClone(field);

      return definition as TemplateField;
    }),
    ...(form.gridLayout
      ? { gridLayout: structuredClone(form.gridLayout) }
      : {}),
  };

  templates.push(template);
  writeTemplates(templates);

  return structuredClone(template);
}

export function renameCustomTemplate(
  id: string,
  title: string,
): void {
  const cleanTitle = title.trim();

  if (!cleanTitle) {
    throw new Error('Template name is required.');
  }

  const templates = readTemplates();
  const index = templates.findIndex(
    (template) => template.id === id,
  );

  if (index === -1) {
    throw new Error('Template not found.');
  }

  templates[index] = {
    ...templates[index],
    title: cleanTitle,
  };

  writeTemplates(templates);
}

export function deleteCustomTemplate(id: string): void {
  const templates = readTemplates();
  writeTemplates(
    templates.filter((template) => template.id !== id),
  );
}
