import type { FormDefinition } from "../types/field";

const STORAGE_KEY = 'form-builder-saved-forms';

function readForms(): FormDefinition[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed as FormDefinition[]
      : [];
  } catch {
    return [];
  }
}

function writeForms(forms: FormDefinition[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(forms));
}

export function getSavedForms(): FormDefinition[] {
  return readForms();
}

export function getSavedForm(id: string): FormDefinition | undefined {
  return readForms().find((form) => form.id === id);
}

export function saveForm(form: FormDefinition): void {
  const forms = readForms();

  const updatedForm: FormDefinition = {
    ...form,
    updatedAt: new Date().toISOString(),
  };

  const index = forms.findIndex((item) => item.id === form.id);

  if (index === -1) {
    forms.push(updatedForm);
  } else {
    forms[index] = updatedForm;
  }

  writeForms(forms);
}

export function deleteSavedForm(id: string): void {
  writeForms(readForms().filter((form) => form.id !== id));
}

export function exportForm(form: FormDefinition): void {
  const blob = new Blob(
    [JSON.stringify(form, null, 2)],
    { type: 'application/json' },
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `${form.title || 'form'}.json`;
  link.click();

  URL.revokeObjectURL(url);
}

export async function importForm(file: File): Promise<FormDefinition> {
  const content = await file.text();
  const parsed: unknown = JSON.parse(content);

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('id' in parsed) ||
    !('title' in parsed) ||
    !('fields' in parsed) ||
    typeof parsed.id !== 'string' ||
    typeof parsed.title !== 'string' ||
    !Array.isArray(parsed.fields)
  ) {
    throw new Error('Invalid form JSON file.');
  }

  return parsed as FormDefinition;
}