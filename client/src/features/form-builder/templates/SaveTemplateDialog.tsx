import { useState } from 'react';
import './SaveTemplateDialog.css';

interface SaveTemplateDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (title: string) => void;
}

export function SaveTemplateDialog({
  open,
  onClose,
  onSave,
}: SaveTemplateDialogProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleSave() {
    const cleanTitle = title.trim();

    if (!cleanTitle) {
      setError('Please enter a template name.');
      return;
    }

    try {
      onSave(cleanTitle);
      setTitle('');
      setError(null);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not save the template.',
      );
    }
  }

  function handleClose() {
    setTitle('');
    setError(null);
    onClose();
  }

  return (
    <div className="template-dialog-overlay">
      <section
        className="template-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-template-title"
      >
        <h2 id="save-template-title">
          Save as Template
        </h2>

        <label htmlFor="custom-template-name">
          Template name
        </label>

        <input
          id="custom-template-name"
          type="text"
          value={title}
          maxLength={80}
          placeholder="e.g. Customer Registration"
          onChange={(event) => {
            setTitle(event.target.value);
            setError(null);
          }}
          autoFocus
        />

        {error && (
          <p className="template-picker-error" role="alert">
            {error}
          </p>
        )}

        <div className="template-dialog-actions">
          <button type="button" onClick={handleClose}>
            Cancel
          </button>

          <button type="button" onClick={handleSave}>
            Save Template
          </button>
        </div>
      </section>
    </div>
  );
}
