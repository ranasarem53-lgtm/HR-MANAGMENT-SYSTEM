/**
 * Builder panel for the form-level grid layout settings.
 *
 * Lets the user pick per-breakpoint column count and column/row gaps,
 * applied live to the preview. Pure controlled component.
 */
import { useState } from 'react';
import type { GridBreakpoint, GridBreakpointSettings } from '../types/field';
import {
  DEFAULT_BASE_SETTINGS,
  breakpointSettings,
} from './formGrid';
import './formGrid.css';

interface FormLayoutPanelProps {
  layout: GridBreakpointSettings;
  onChange: (settings: GridBreakpointSettings) => void;
}

const BREAKPOINT_TABS: { id: GridBreakpoint; label: string }[] = [
  { id: 'base', label: 'Mobile' },
  { id: 'tablet', label: 'Tablet' },
  { id: 'desktop', label: 'Desktop' },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** One breakpoint's settings editor (columns + gaps). */
function BreakpointSettingsEditor({ layout, onChange }: FormLayoutPanelProps) {
  return (
    <div className="grid-layout-controls">
      <label>
        Columns
        <select
          value={layout.columns}
          onChange={(e) =>
            onChange({ ...layout, columns: clamp(Number(e.target.value), 1, 12) })
          }
        >
          {[1, 2, 3, 4, 6, 12].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        Column gap (px)
        <input
          type="number"
          min={0}
          max={48}
          value={layout.columnGap}
          onChange={(e) =>
            onChange({ ...layout, columnGap: clamp(Number(e.target.value) || 0, 0, 48) })
          }
        />
      </label>
      <label>
        Row gap (px)
        <input
          type="number"
          min={0}
          max={48}
          value={layout.rowGap}
          onChange={(e) =>
            onChange({ ...layout, rowGap: clamp(Number(e.target.value) || 0, 0, 48) })
          }
        />
      </label>
    </div>
  );
}

interface FormLayoutPanelRootProps {
  gridLayout: import('../types/field').FormGridLayout | undefined;
  onLayoutChange: (layout: import('../types/field').FormGridLayout) => void;
}

/** Full panel: breakpoint tabs + live settings. */
export function FormLayoutPanel({ gridLayout, onLayoutChange }: FormLayoutPanelRootProps) {
  const [breakpoint, setBreakpoint] = useState<GridBreakpoint>('base');

  function update(settings: GridBreakpointSettings) {
    onLayoutChange({ ...(gridLayout ?? { base: { ...DEFAULT_BASE_SETTINGS } }), [breakpoint]: settings });
  }

  return (
    <section className="grid-layout-panel" aria-label="Grid layout settings">
      <h3>Grid Layout</h3>
      <div className="grid-layout-breakpoint-tabs" role="tablist" aria-label="Breakpoint">
        {BREAKPOINT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={breakpoint === tab.id}
            className={breakpoint === tab.id ? 'is-active' : ''}
            onClick={() => setBreakpoint(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <BreakpointSettingsEditor
        layout={breakpointSettings(gridLayout, breakpoint)}
        onChange={update}
      />
    </section>
  );
}
