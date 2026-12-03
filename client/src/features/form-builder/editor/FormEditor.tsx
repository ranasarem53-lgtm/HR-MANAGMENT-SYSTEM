/**
 * FormEditor: the editor UI of the form-builder.
 *
 * Uses useFormEditor for the data layer and keeps the selected field id
 * locally. Layout: left column (add bar + field list), properties panel,
 * and a live preview rendered in its own box.
 */
import { useEffect, useState } from 'react';
import type { FieldDefinition, FieldType, FormDefinition } from '../types/field';
import { FIELD_REGISTRY } from '../registry/fieldRegistry';
import { FormBuilder } from '../ui/FormBuilder';
import { loadDraft, saveDraft, clearDraft } from '../persistence/draftStorage';
import { serializeForm } from '../persistence/serializeForm';
import { useFormEditor } from './useFormEditor';
import { AddFieldBar } from './AddFieldBar';
import { FieldList} from './FieldList';
import { FieldPropertiesPanel } from './FieldPropertiesPanel';
import { FormFileControls } from './FormFileControls';
import { TemplatePicker } from '../templates/TemplatePicker';
import { createFormFromTemplate } from '../templates/templateTypes';
import type { TemplateDefinition } from '../templates/templateTypes';
import './formEditor.css';

interface FormEditorProps {
  initial: FormDefinition;
  /** Opens with the template picker shown (entry point: create new form). */
  openWithTemplates?: boolean;
}

const TYPES: FieldType[] = ['text', 'email', 'number', 'textarea', 'select', 'checkbox'];
const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

/** File name from the title: letters, digits and dashes only, else "form". */
function exportFileName(title: string): string {
  const safe = title
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return (safe === '' ? 'form' : safe) + '.json';
}

/** Registry label lowercased first letter for "Add ..." buttons. */
function addButtonLabel(type: FieldType): string {
  const label = FIELD_REGISTRY[type].label;
  return 'Add ' + label.charAt(0).toLowerCase() + label.slice(1);
}

export function FormEditor({ initial, openWithTemplates = false }: FormEditorProps) {
  const [initialForm] = useState<FormDefinition>(() => {
    try {
      return loadDraft(window.localStorage) ?? initial;
    } catch {
      return initial;
    }
  });
  const {
    form,
    addField,
    removeField,
    updateField,
    moveField,
    reorderField,
    setTitle,
    replaceForm,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useFormEditor(initialForm);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr');
  const [pickerOpen, setPickerOpen] = useState(openWithTemplates);

  useEffect(() => {
    try {
      saveDraft(window.localStorage, form);
    } catch {
      // Storage may be unavailable; saving a draft is best-effort.
    }
  }, [form]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const withCtrl = event.ctrlKey || event.metaKey;
      if (!withCtrl) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tag = target ? target.tagName : '';
      // Inside text fields, keep the browser's own text undo.
      if (TYPING_TAGS.includes(tag)) {
        return;
      }
      const key = event.key.toLowerCase();
      const isUndo = key === 'z' && !event.shiftKey;
      const isRedo = key === 'y' || (key === 'z' && event.shiftKey);
      if (isUndo) {
        event.preventDefault();
        undo();
      } else if (isRedo) {
        event.preventDefault();
        redo();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  function handleExport() {
    const blob = new Blob([serializeForm(form)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = exportFileName(form.title);
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(imported: FormDefinition) {
    replaceForm(imported);
    setSelectedId(undefined);
  }

  /** Start a fresh form from a registered template (fresh ids, editor state reset). */
  function handleUseTemplate(template: TemplateDefinition) {
    const next = createFormFromTemplate(template);
    try {
      clearDraft(window.localStorage);
    } catch {
      // Best-effort.
    }
    replaceForm(next);
    setSelectedId(undefined);
    setPickerOpen(false);
  }

  function handleReset() {
    try {
      clearDraft(window.localStorage);
    } catch {
      // Best-effort.
    }
    replaceForm(initial);
    setSelectedId(undefined);
  }

  const selectedField: FieldDefinition | undefined = selectedId
    ? form.fields.find((f) => f.id === selectedId)
    : undefined;
    function handleAdd(type: FieldType) {
    const id = addField(type);
    setSelectedId(id);
  }

  function handleRemove(id: string) {
    removeField(id);
    if (selectedId === id) {
      setSelectedId(undefined);
    }
  }

  return (
    <div className="form-editor">
      <div className="form-editor-header">
        <label htmlFor="form-editor-title">Form title</label>
        <input
          id="form-editor-title"
          type="text"
          value={form.title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <h2>{form.title}</h2>
        <label htmlFor="form-editor-direction">Preview direction</label>
        <select
          id="form-editor-direction"
          value={direction}
          onChange={(e) => setDirection(e.target.value === 'rtl' ? 'rtl' : 'ltr')}
        >
          <option value="ltr">LTR</option>
          <option value="rtl">RTL</option>
        </select>
        <button
          type="button"
          className="form-file-button"
          onClick={() => setPickerOpen(true)}
        >
          New from template
        </button>
        <FormFileControls onExport={handleExport} onImport={handleImport} />
        <button type="button" className="form-file-button" onClick={handleReset}>
          Reset to sample
        </button>
        <button type="button" className="form-file-button" onClick={undo} disabled={!canUndo}>
          Undo
        </button>
        <button type="button" className="form-file-button" onClick={redo} disabled={!canRedo}>
          Redo
        </button>
      </div>

      <div className="form-editor-columns">
        <section className="form-editor-left" aria-label="Fields">
          <AddFieldBar
            types={TYPES}
            labelFor={(type) => addButtonLabel(type)}
            onAdd={handleAdd}
          />
          <FieldList
            fields={form.fields}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={moveField}
            onRemove={handleRemove}
            onReorder={reorderField}
          />
        </section>

        <section className="form-editor-properties" aria-label="Field properties">
          {selectedField ? (
       <FieldPropertiesPanel
       field={selectedField}
       otherFields={form.fields.filter(
         (field) => field.id !== selectedField?.id,
       )}
       onUpdate={(patch) =>
         updateField(selectedField.id, patch as Partial<FieldDefinition>)
       }
     />
          ) : (
            <p>No field selected.</p>
          )}
        </section>

        <TemplatePicker
          open={pickerOpen}
          onSelect={handleUseTemplate}
          onClose={() => setPickerOpen(false)}
        />

        <section className="form-editor-preview" aria-label="Live preview">
          <h3>Live preview</h3>
          <div
            className="form-editor-preview-box"
            data-testid="form-preview"
            dir={direction}
          >
            <FormBuilder key={JSON.stringify(form.fields)} definition={form} onValid={() => {}} />
          </div>
        </section>
      </div>
    </div>
  );
}