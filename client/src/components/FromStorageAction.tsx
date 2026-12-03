import { useRef, useState } from 'react';

import type { FormDefinition } from '../features/form-builder/types/field';

import {
  saveForm as persistForm,
  exportForm,
  importForm,
} from '../features/form-builder/storage/formstorage';

interface FormStorageActionsProps {
  form: FormDefinition;
  onImport: (form: FormDefinition) => void;
}

export function FormStorageActions({
  form,
  onImport,
}: FormStorageActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');

  function handleSave() {
    try {
      persistForm(form);
      setMessage('تم حفظ النموذج بنجاح.');
    } catch {
      setMessage('تعذر حفظ النموذج.');
    }
  }

  function handleExport() {
    try {
      exportForm(form);
      setMessage('تم تصدير النموذج بنجاح.');
    } catch {
      setMessage('تعذر تصدير النموذج.');
    }
  }

  async function handleImport(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const importedForm = await importForm(file);
      onImport(importedForm);
      setMessage('تم استيراد النموذج بنجاح.');
    } catch {
      setMessage('ملف JSON غير صالح.');
    } finally {
      event.target.value = '';
    }
  }

  return (
    <section className="form-storage-actions">
      <button type="button" onClick={handleSave}>
        Save Form
      </button>

      <button type="button" onClick={handleExport}>
        Export JSON
      </button>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
      >
        Import JSON
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleImport}
      />

      {message && (
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}
    </section>
  );
}