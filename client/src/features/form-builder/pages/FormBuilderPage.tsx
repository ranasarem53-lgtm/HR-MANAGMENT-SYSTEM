 import { useEffect, useState } from 'react';
import '../builder.css';

import { useFormBuilderStore } from '../store/formBuilderStore';

import { TemplatePicker } from '../templates/TemplatePicker';
import { createFormFromTemplate } from '../templates/templateTypes';
import { getTemplate } from '../templates/templateRegistry';
import { SaveTemplateDialog } from '../templates/SaveTemplateDialog';
import { saveCustomTemplate } from '../templates/customTemplateStorage';

import type {
FieldType,
FormDefinition,
FormField,
} from '../types/field';

import { BuilderHeader } from '../components/builder/BuilderHeader';
import { FormLayoutPanel } from '../layout/FormLayoutPanel';
import { resolveLayout } from '../layout/formGrid';

import { FieldSidebar } from '../components/sidebar/FieldSidebar';
import { FormCanvas } from '../components/canvas/FormCanvas';
import { FieldProperties } from '../components/properties/FieldProperties';
import { DraftManager } from '../components/drafts/DraftManager';

import { FormRenderer } from '../../../components/FormRenderer';

import { saveDraftCollection } from '../utils/drafStorage';

import {
exportFormToJson,
importFormFromJson,
} from '../utils/FormFileUtils';

import { createDraft } from '../utils/draftUtils';

const STORAGE_DELAY = 500;

function createField(type: FieldType): FormField {
const id = crypto.randomUUID();

const base = {
id,
name: "${type}_${id.slice(0, 8)}",
label: "New ${type} field",
required: false,
placeholder: '',
};

switch (type) {
case 'text':
case 'email':
case 'password':
case 'number':
case 'date':
case 'textarea':
return { ...base, type };

case 'select':
case 'radio':
  return {
    ...base,
    type,
    options: [
      { label: 'Option 1', value: 'option1' },
      { label: 'Option 2', value: 'option2' },
    ],
  };

case 'checkbox':
  return { ...base, type };

default:
  throw new Error(`Unsupported field type: ${type}`);

}
}

export function FormBuilderPage() {
const [saveTemplateOpen, setSaveTemplateOpen] = useState(false);
const [submissionMessage, setSubmissionMessage] = useState<
string | null>

(null);

const collection = useFormBuilderStore(
(state) => state.collection,
);

const selectedFieldId = useFormBuilderStore(
(state) => state.selectedFieldId,
);

const preview = useFormBuilderStore(
(state) => state.preview,
);

const pickerOpen = useFormBuilderStore(
(state) => state.pickerOpen,
);

const pickerError = useFormBuilderStore(
(state) => state.pickerError,
);

const saveStatus = useFormBuilderStore(
(state) => state.saveStatus,
);

const updateActiveForm = useFormBuilderStore(
(state) => state.updateActiveForm,
);

const createNewDraft = useFormBuilderStore(
(state) => state.createNewDraft,
);

const selectExistingDraft = useFormBuilderStore(
(state) => state.selectExistingDraft,
);

const renameExistingDraft = useFormBuilderStore(
(state) => state.renameExistingDraft,
);

const deleteExistingDraft = useFormBuilderStore(
(state) => state.deleteExistingDraft,
);

const setSelectedFieldId = useFormBuilderStore(
(state) => state.setSelectedFieldId,
);

const setPreview = useFormBuilderStore(
(state) => state.setPreview,
);

const setPickerOpen = useFormBuilderStore(
(state) => state.setPickerOpen,
);

const setPickerError = useFormBuilderStore(
(state) => state.setPickerError,
);

const setSaveStatus = useFormBuilderStore(
(state) => state.setSaveStatus,
);

const activeDraft =
collection.drafts.find(
(draft) => draft.id === collection.activeDraftId,
) ?? collection.drafts[0];

const form = activeDraft.form;

const selectedField =
form.fields.find(
(field) => field.id === selectedFieldId,
) ?? null;

// Automatically save changes to browser storage.
useEffect(() => {
setSaveStatus('saving');

const timeoutId = window.setTimeout(() => {
  const success = saveDraftCollection(collection);
  setSaveStatus(success ? 'saved' : 'error');
}, STORAGE_DELAY);

return () => window.clearTimeout(timeoutId);

}, [collection, setSaveStatus]);

// Draft management.
function handleCreateDraft() {
createNewDraft();
setSubmissionMessage(null);
}
 function handleSelectDraft(id: string) {
selectExistingDraft(id);
setSubmissionMessage(null);
}

function handleRenameDraft(id: string, name: string) {
renameExistingDraft(id, name);
}

function handleDeleteDraft(id: string) {
deleteExistingDraft(id);
setSubmissionMessage(null);
}

// Export a selected draft as JSON.
function handleExportDraft(id: string) {
const draft = collection.drafts.find(
(item) => item.id === id,
);

if (!draft) {
  alert('Form not found.');
  return;
}

try {
  exportFormToJson(draft.form);
} catch (error) {
  console.error('Export failed:', error);
  alert('Failed to export the form.');
}

}

// Import a form from a JSON file.
async function handleImportDraft(file: File) {
try {
const importedForm = await importFormFromJson(file);

  const draft = createDraft(
    importedForm,
    importedForm.title,
  );

  useFormBuilderStore.setState((state) => ({
    collection: {
      ...state.collection,
      drafts: [...state.collection.drafts, draft],
      activeDraftId: draft.id,
    },
    selectedFieldId: null,
    preview: false,
  }));

  setSubmissionMessage(null);
  alert('Form imported successfully!');
} catch (error) {
  console.error('Import failed:', error);

  alert(
    error instanceof Error
      ? error.message
      : 'Failed to import the form.',
  );
}

}

// Create a form from a selected template.
function startFromTemplate(templateId: string) {
setPickerError(null);

try {
  const template = getTemplate(templateId);

  if (!template) {
    setPickerError(`
      Template "${templateId}" is not registered.,
   ` );
    return;
  }

  const next = createFormFromTemplate(template);

  updateActiveForm(() => next);

  setSelectedFieldId(null);
  setPickerError(null);
  setPickerOpen(false);
  setSubmissionMessage(null);
} catch (error) {
  console.error('Template creation failed:', error);

  setPickerError(
    'Failed to create the form. Please try again.',
  );
}

}

// Save the current form as a reusable custom template.
function handleSaveAsTemplate(title: string) {
try {
saveCustomTemplate(form, title);
setSaveTemplateOpen(false);

  alert('Template saved successfully!');
} catch (error) {
  alert(
    error instanceof Error
      ? error.message
      : 'Failed to save template.',
  );
}

}

// Add a new field to the current form.
function addField(type: FieldType) {
const field = createField(type);

updateActiveForm((current) => ({
  ...current,
  fields: [...current.fields, field],
}));

setSelectedFieldId(field.id);

}

// Update an existing field.
function updateField(
id: string,
updates: Partial<FormField>,
) {
updateActiveForm((current) => ({
...current,
fields: current.fields.map((field) =>
field.id === id
? {
...field,
...updates,
id: field.id,
} as FormField
: field,
),
}));
}

// Duplicate an existing field.
function duplicateField(id: string) {
const index = form.fields.findIndex(
(field) => field.id === id,
);

if (index === -1) return;

const original = form.fields[index];
const newId = crypto.randomUUID();
const copy = structuredClone(original);

copy.id = newId;
copy.name =`${original.name ?? original.id}_copy_${newId.slice(0, 8)}`;
copy.label = `${original.label} (Copy)`;

updateActiveForm((current) => ({
  ...current,
  fields: [
    ...current.fields.slice(0, index + 1),
    copy,
    ...current.fields.slice(index + 1),
  ],
}));

setSelectedFieldId(newId);

}

// Delete a field.
function deleteField(id: string) {
updateActiveForm((current) => ({
...current,
fields: current.fields.filter(
(field) => field.id !== id,
),
}));

if (selectedFieldId === id) {
  setSelectedFieldId(null);
}

}

// Move a field up or down.
function moveField(
id: string,
direction: 'up' | 'down',
) {
updateActiveForm((current) => {
const index = current.fields.findIndex(
(field) => field.id === id,
);

  if (index === -1) return current;

  const targetIndex =
    direction === 'up' ? index - 1 : index + 1;

  if (
    targetIndex < 0 ||
    targetIndex >= current.fields.length
  ) {
    return current;
  }

  const fields = [...current.fields];
[fields[index], fields[targetIndex]] = [
    fields[targetIndex],
    fields[index],
  ];

  return {
    ...current,
    fields,
  };
});

}

// Update the form grid layout.
function setGridLayout(
layout: FormDefinition['gridLayout'],
) {
updateActiveForm((current) => ({
...current,
gridLayout: layout,
}));
}

// Manually save all drafts.
function saveForm() {
const success = saveDraftCollection(collection);

setSaveStatus(success ? 'saved' : 'error');

if (success) {
  alert('All forms saved successfully!');
} else {
  alert(
    'Could not save forms. Please check browser storage.',
  );
}

}

return (
<div className="form-builder-page">
<BuilderHeader
title={form.title}
onTitleChange={(title) =>
updateActiveForm((current) => ({
...current,
title,
}))
}
onPreview={() => {
setSubmissionMessage(null);
setPreview(!preview);
}}
onSave={saveForm}
onSaveAsTemplate={() => setSaveTemplateOpen(true)}
onOpenTemplates={() => {
setPickerError(null);
setPickerOpen(true);
}}
/>

  <div className="form-save-status" role="status">
    {saveStatus === 'saving' && 'Saving changes...'}
    {saveStatus === 'saved' && 'All changes saved'}
    {saveStatus === 'error' && 'Failed to save changes'}
  </div>

  <DraftManager
    drafts={collection.drafts}
    activeDraftId={activeDraft.id}
    onCreate={handleCreateDraft}
    onSelect={handleSelectDraft}
    onRename={handleRenameDraft}
    onDelete={handleDeleteDraft}
    onExport={handleExportDraft}
    onImport={handleImportDraft}
  />

  <FormLayoutPanel
    gridLayout={resolveLayout(form.gridLayout)}
    onLayoutChange={setGridLayout}
  />

  <div className="form-builder-layout">
    <FieldSidebar onAddField={addField} />

    <FormCanvas
      fields={form.fields}
      gridLayout={form.gridLayout}
      selectedFieldId={selectedFieldId}
      onSelectField={setSelectedFieldId}
      onDeleteField={deleteField}
      onDuplicateField={duplicateField}
      onMoveField={moveField}
    />

    <FieldProperties
      field={selectedField}
      otherFields={form.fields.filter(
        (item) => item.id !== selectedField?.id,
      )}
      onUpdate={updateField}
    />
  </div>

  <TemplatePicker
    open={pickerOpen}
    onSelect={(template) =>
      startFromTemplate(template.id)
    }
    onClose={() => {
      setPickerOpen(false);
      setPickerError(null);
    }}
  />

  {pickerError && (
    <p
      role="alert"
      className="template-picker-error"
    >
      {pickerError}
    </p>
  )}

  <SaveTemplateDialog
    open={saveTemplateOpen}
    onClose={() => setSaveTemplateOpen(false)}
    onSave={handleSaveAsTemplate}
  />

  {preview && (
    <div className="form-preview-modal">
      <div>
        <button
          type="button"
          onClick={() => {
            setPreview(false);
            setSubmissionMessage(null);
          }}
        >
          Close Preview
        </button>

        {submissionMessage && (
          <div
            role="status"
            className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-green-400"
          >
            {submissionMessage}
          </div>
        )}

        <FormRenderer
          key={form.id}
          form={form}
          onSubmit={(values) => {
            console.log('Form submitted:', values);
            setSubmissionMessage(
              'Form submitted successfully!',
            );
          }}
          onStateChange={() => {
            setSubmissionMessage(null);
          }}
        />
      </div>
    </div>
  )}
</div>

);
}