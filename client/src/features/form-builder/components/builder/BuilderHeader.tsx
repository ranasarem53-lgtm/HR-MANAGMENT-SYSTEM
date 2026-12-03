interface BuilderHeaderProps {
    title: string;
    onTitleChange: (title: string) => void;
    onPreview: () => void;
    onSave: () => void;
    onOpenTemplates: () => void;
    onSaveAsTemplate: () => void;
  }
  
  export function BuilderHeader({
    title,
    onTitleChange,
    onPreview,
    onSave,
    onOpenTemplates,
    onSaveAsTemplate,
  }: BuilderHeaderProps) {
    return (
      <header className="builder-header">
        <div>
          <input
            aria-label="Form title"
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Untitled form"
          />
  
          <span>Dynamic Form Builder</span>
        </div>
  
        <div className="builder-header-actions">
          <button type="button" onClick={onOpenTemplates}>
            Templates
          </button>
  
          <button type="button" onClick={onPreview}>
            Preview
          </button>
  
          <button type="button" onClick={onSave}>
            Save
          </button>
  
          <button type="button" onClick={onSaveAsTemplate}>
            Save as Template
          </button>
        </div>
      </header>
    );
  }