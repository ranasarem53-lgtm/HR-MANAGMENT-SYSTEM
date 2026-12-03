import React, { useMemo, useState } from 'react';
import type { FormDefinition } from '../types/field';

interface SchemaPreviewProps {
  form: FormDefinition;
}

export const SchemaPreview: React.FC<SchemaPreviewProps> = ({ form }) => {
  const [copied, setCopied] = useState(false);

  const json = useMemo(() => JSON.stringify(form, null, 2), [form]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (e.g. insecure context); ignore silently.
    }
  };

  return (
    <div className="schema-preview" style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 1rem',
          backgroundColor: '#1e1e2e',
          borderBottom: '1px solid #313244',
          borderRadius: '0.5rem 0 0',
        }}
      >
        <span
          style={{
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            color: '#a6adc8',
            letterSpacing: '0.05em',
          }}
        >
          FormDefinition JSON
        </span>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            fontFamily: 'monospace',
            fontSize: '0.75rem',
            padding: '0.25rem 0.75rem',
            border: '1px solid #45475a',
            borderRadius: '0.25rem',
            backgroundColor: copied ? '#a6e3a1' : '#313244',
            color: copied ? '#1e1e2e' : '#cdd6f4',
            cursor: 'pointer',
            transition: 'background-color 0.2s, color 0.2s',
          }}
        >
          {copied ? '✓ Copied!' : 'Copy'}
        </button>
      </div>
      <pre
        style={{
          margin: 0,
          padding: '1rem',
          backgroundColor: '#11111b',
          color: '#cdd6f4',
          border: '1px solid #313244',
          borderTop: 'none',
          borderRadius: '0 0 0.5rem 0.5rem',
          fontFamily: "'Fira Code', 'Consolas', monospace",
          fontSize: '0.8rem',
          lineHeight: 1.5,
          overflow: 'auto',
          maxHeight: '480px',
          whiteSpace: 'pre',
          textAlign: 'left',
          direction: 'ltr',
        }}
      >
        <code>{json}</code>
      </pre>
    </div>
  );
};

export default SchemaPreview;
