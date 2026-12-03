import { useEffect, useState } from 'react';

import { listTemplates } from './templateRegistry';
import type { TemplateDefinition } from './templateTypes';

import {
  listCustomTemplates,
  renameCustomTemplate,
  deleteCustomTemplate,
} from './customTemplateStorage';

interface TemplatePickerProps {
  open: boolean;
  onSelect: (template: TemplateDefinition) => void;
  onClose: () => void;
}

export function TemplatePicker({
  open,
  onSelect,
  onClose,
}: TemplatePickerProps) {
  const [customTemplates, setCustomTemplates] = useState<
    TemplateDefinition[]
  >([]);

  const [selectedId, setSelectedId] = useState<string | null>(
    null,
  );

  const [error, setError] = useState<string | null>(null);

  function refreshCustomTemplates() {
    setCustomTemplates(listCustomTemplates());
  }

  useEffect(() => {
    if (open) {
      refreshCustomTemplates();
      setSelectedId(null);
      setError(null);
    }
  }, [open]);

  if (!open) return null;

  const builtInTemplates = listTemplates();

  function handleRename(template: TemplateDefinition) {
    const newTitle = window.prompt(
      'Enter the new template name:',
      template.title,
    );

    if (newTitle === null) return;

    try {
      renameCustomTemplate(template.id, newTitle);
      refreshCustomTemplates();
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not rename the template.',
      );
    }
  }

  function handleDelete(template: TemplateDefinition) {
    const confirmed = window.confirm(
      `Delete "${template.title}"?`,
    );

    if (!confirmed) return;

    try {
      deleteCustomTemplate(template.id);
      refreshCustomTemplates();

      if (selectedId === template.id) {
        setSelectedId(null);
      }

      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not delete the template.',
      );
    }
  }

  function renderTemplate(
    template: TemplateDefinition,
    custom: boolean,
  ) {
    return (
      <div
        key={template.id}
        className={`template-card ${
          selectedId === template.id ? 'selected' : ''
        }`}
      >
        <button
          type="button"
          className="template-card-select"
          onClick={() => {
            setSelectedId(template.id);
            setError(null);
          }}
        >
          <strong>{template.title}</strong>

          {template.description && (
            <p>{template.description}</p>
          )}

          <span>
            {template.fields.length} fields
          </span>
        </button>

        {custom && (
          <div className="template-card-actions">
            <button
              type="button"
              onClick={() => handleRename(template)}
            >
              Rename
            </button>

            <button
              type="button"
              onClick={() => handleDelete(template)}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  const selectedTemplate = [
    ...builtInTemplates,
    ...customTemplates,
  ].find((template) => template.id === selectedId);

  return (
    <div className="template-picker-overlay">
      <section
        className="template-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="template-picker-title"
      >
        <header className="template-picker-header">
          <h2 id="template-picker-title">
            Choose a Template
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        {error && (
          <p className="template-picker-error" role="alert">
            {error}
          </p>
        )}

        <div className="template-picker-section">
          <h3>Built-in Templates</h3>

          <div className="template-picker-grid">
            {builtInTemplates.map((template) =>
              renderTemplate(template, false),
            )}
          </div>
        </div>

        <div className="template-picker-section">
          <h3>My Templates</h3>

          {customTemplates.length === 0 ? (
            <p className="template-empty-state">
              You haven't saved any custom templates yet.
            </p>
          ) : (
            <div className="template-picker-grid">
              {customTemplates.map((template) =>
                renderTemplate(template, true),
              )}
            </div>
          )}
        </div>

        <footer className="template-picker-footer">
          <button
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!selectedTemplate}
            onClick={() => {
              if (!selectedTemplate) return;

              onSelect(selectedTemplate);
            }}
          >
            Use Template
          </button>
        </footer>
      </section>
    </div>
  );
}
