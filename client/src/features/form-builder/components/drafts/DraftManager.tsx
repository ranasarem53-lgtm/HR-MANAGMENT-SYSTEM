 import { useRef, useState } from 'react';
import type { FormDraft } from '../../types/draftTypes';
import './DraftManager.css';

interface DraftManagerProps {
  drafts: FormDraft[];
  activeDraftId: string | null;
  onCreate: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string) => void;
  onImport: (file: File) => void;
}

export function DraftManager({
  drafts,
  activeDraftId,
  onCreate,
  onSelect,
  onRename,
  onDelete,
  onExport,
  onImport,
}: DraftManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  function startEditing(draft: FormDraft) {
    setEditingId(draft.id);
    setEditingName(draft.name);
  }

  function finishEditing() {
    if (editingId && editingName.trim()) {
      onRename(editingId, editingName.trim());
    }

    setEditingId(null);
    setEditingName('');
  }

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (file) {
      onImport(file);
    }

    event.target.value = '';
  }

  return (
    <section className="draft-manager">
      <div className="draft-manager-header">
        <div>
          <h2>My Forms</h2>
          <span>{drafts.length} saved forms</span>
        </div>

        <div className="draft-manager-toolbar">
          <button type="button" onClick={onCreate}>
            + New Form
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            Import Form
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleFileChange}
          />
        </div>
      </div>

      <div className="draft-list">
        {drafts.map((draft) => {
          const isActive = draft.id === activeDraftId;
          const isEditing = draft.id === editingId;

          return (
            <div
              className={`draft-item ${isActive ? 'active' : ''}`}
              key={draft.id}
            >
              {isEditing ? (
                <div className="draft-edit">
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(event) =>
                      setEditingName(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        finishEditing();
                      }

                      if (event.key === 'Escape') {
                        setEditingId(null);
                        setEditingName('');
                      }
                    }}
                  />

                  <button type="button" onClick={finishEditing}>
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className="draft-select"
                    onClick={() => onSelect(draft.id)}
                  >
                    <strong>{draft.name}</strong>

                    <small>
                      Updated{' '}
                      {new Date(draft.updatedAt).toLocaleString()}
                    </small>
                  </button>

                  <div className="draft-actions">
                    <button
                      type="button"
                      onClick={() => onExport(draft.id)}
                    >
                      Export
                    </button>

                    <button
                      type="button"
                      onClick={() => startEditing(draft)}
                    >
                      Rename
                    </button>
 <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(`Delete "${draft.name}"?`)
                        ) {
                          onDelete(draft.id);
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}