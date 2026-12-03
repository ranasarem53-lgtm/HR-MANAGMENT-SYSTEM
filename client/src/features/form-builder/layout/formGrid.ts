/**
 * Form grid layout engine.
 *
 * Converts FormGridLayout / FieldGridLayout into inline CSS custom
 * properties consumed by formGrid.css (CSS Grid). Dynamic values are
 * always expressed as CSS variables — never as dynamic Tailwind class
 * names — so the build pipeline cannot miss them.
 */
import type {
  FieldGridLayout,
  FormGridLayout,
  GridBreakpoint,
  GridBreakpointSettings,
} from '../types/field';

/** Clamps a number into an inclusive range. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Columns default when a breakpoint inherits from the previous one. */
export const DEFAULT_BASE_SETTINGS: GridBreakpointSettings = {
  columns: 12,
  columnGap: 16,
  rowGap: 16,
};

/** Safe settings for a breakpoint, falling back to `base`. */
export function breakpointSettings(
  layout: FormGridLayout | undefined,
  breakpoint: GridBreakpoint,
): GridBreakpointSettings {
  if (breakpoint === 'base') {
    return layout?.base ?? DEFAULT_BASE_SETTINGS;
  }
  return layout?.[breakpoint] ?? breakpointSettings(layout, 'base');
}

/** Resolve the span of one field at one breakpoint (1..12). */
export function fieldSpan(
  field: { layout?: FieldGridLayout },
  breakpoint: GridBreakpoint,
): number {
  const span =
    field.layout?.[breakpoint] ??
    field.layout?.colSpan ??
    12;

  return clamp(span, 1, 12);
}

/** Inline CSS custom properties for the form grid container. */
export function gridStyle(layout: FormGridLayout | undefined): Record<string, string> {
  const base = breakpointSettings(layout, 'base');
  const tablet = breakpointSettings(layout, 'tablet');
  const desktop = breakpointSettings(layout, 'desktop');

  return {
    '--fb-cols-base': String(clamp(base.columns, 1, 12)),
    '--fb-gap-x-base': String(clamp(base.columnGap, 0, 48)) + 'px',
    '--fb-gap-y-base': String(clamp(base.rowGap, 0, 48)) + 'px',
    '--fb-cols-tablet': String(clamp(tablet.columns, 1, 12)),
    '--fb-gap-x-tablet': String(clamp(tablet.columnGap, 0, 48)) + 'px',
    '--fb-gap-y-tablet': String(clamp(tablet.rowGap, 0, 48)) + 'px',
    '--fb-cols-desktop': String(clamp(desktop.columns, 1, 12)),
    '--fb-gap-x-desktop': String(clamp(desktop.columnGap, 0, 48)) + 'px',
    '--fb-gap-y-desktop': String(clamp(desktop.rowGap, 0, 48)) + 'px',
  };
}

/** Inline CSS custom properties for one grid item (field wrapper). */
export function fieldStyle(
  field: { layout?: FieldGridLayout },
  columns: FormGridLayout | undefined,
): Record<string, string> {
  const base = breakpointSettings(columns, 'base');
  const tablet = breakpointSettings(columns, 'tablet');
  const desktop = breakpointSettings(columns, 'desktop');

  // Spans are normalized against the active column count so a span of 6
  // still means "half the row" when the grid drops to 6 columns.
  const normalize = (span: number, cols: number) =>
    String(Math.max(1, Math.round((span / 12) * cols)));

  return {
    '--fb-span-base': normalize(fieldSpan(field, 'base'), clamp(base.columns, 1, 12)),
    '--fb-span-tablet': normalize(fieldSpan(field, 'tablet'), clamp(tablet.columns, 1, 12)),
    '--fb-span-desktop': normalize(fieldSpan(field, 'desktop'), clamp(desktop.columns, 1, 12)),
  };
}

const DEFAULT_LAYOUT: FormGridLayout = {
  base: { ...DEFAULT_BASE_SETTINGS },
};

/** Returns the layout if usable, else a default so the grid still renders. */
export function resolveLayout(layout: FormGridLayout | undefined): FormGridLayout {
  return layout ?? DEFAULT_LAYOUT;
}
