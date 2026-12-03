// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FieldDefinition } from '../types/field';
import { createField } from '../factories/createField';
import { FieldList } from './FieldList';

afterEach(cleanup);

const a = createField('text', { label: 'Alpha' }, () => 'a');
const b = createField('email', { label: 'Beta' }, () => 'b');
const c = createField('number', { label: 'Gamma' }, () => 'c');
const fields: FieldDefinition[] = [a, b, c];

function setup() {
  const onReorder = vi.fn();
  render(
    <FieldList
      fields={fields}
      selectedId={undefined}
      onSelect={vi.fn()}
      onMove={vi.fn()}
      onRemove={vi.fn()}
      onReorder={onReorder}
    />,
  );
  return { onReorder };
}

describe('FieldList drag handles', () => {
  it('every field has a drag handle with a unique aria-label including the field name', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Drag to reorder: Alpha' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Drag to reorder: Beta' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Drag to reorder: Gamma' })).not.toBeNull();

    // No duplicate aria-labels between fields.
    const handles = screen.getAllByRole('button', { name: /^Drag to reorder:/ });
    const labels = handles.map((h) => h.getAttribute('aria-label'));
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('the old up/down buttons still exist and work (first up disabled, last down disabled)', async () => {
    const user = userEvent.setup();
    const { onReorder } = setup();

    expect(
      (screen.getByRole('button', { name: 'Move field up: Alpha' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (screen.getByRole('button', { name: 'Move field down: Gamma' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Move field up: Beta' }));

    // Select and delete buttons remain too.
    expect(screen.getByRole('button', { name: 'Select field: Alpha' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Delete field: Alpha' })).not.toBeNull();

    // onReorder was not called by the up/down buttons (they use onMove).
    expect(onReorder).not.toHaveBeenCalled();
  });
});
