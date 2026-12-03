// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { FormEditor } from './FormEditor';

afterEach(cleanup);
beforeEach(() => {
  window.localStorage.clear();
});

const NEW_FIELD = 'Select field: Text field';

describe('FormEditor undo/redo', () => {
  it('Undo and Redo are disabled until there is something to do', async () => {
    render(<FormEditor initial={sampleForm} />);
    const user = userEvent.setup();
    const undoButton = screen.getByRole('button', { name: 'Undo' }) as HTMLButtonElement;
    const redoButton = screen.getByRole('button', { name: 'Redo' }) as HTMLButtonElement;
    expect(undoButton.disabled).toBe(true);
    expect(redoButton.disabled).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Add text field' }));
    expect(undoButton.disabled).toBe(false);
  });

  it('Undo removes an added field and Redo brings it back', async () => {
    render(<FormEditor initial={sampleForm} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add text field' }));
    expect(screen.queryByRole('button', { name: NEW_FIELD })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.queryByRole('button', { name: NEW_FIELD })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Redo' }));
    expect(screen.queryByRole('button', { name: NEW_FIELD })).not.toBeNull();
  });

  it('Ctrl+Z and Ctrl+Y work when focus is not in a text field', async () => {
    render(<FormEditor initial={sampleForm} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add text field' }));

    await user.keyboard('{Control>}z{/Control}');
    expect(screen.queryByRole('button', { name: NEW_FIELD })).toBeNull();

    await user.keyboard('{Control>}y{/Control}');
    expect(screen.queryByRole('button', { name: NEW_FIELD })).not.toBeNull();
  });

  it('Ctrl+Z inside a text field does not trigger the editor undo', async () => {
    render(<FormEditor initial={sampleForm} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Add text field' }));

    await user.click(screen.getByLabelText('Form title'));
    await user.keyboard('{Control>}z{/Control}');
    expect(screen.queryByRole('button', { name: NEW_FIELD })).not.toBeNull();
  });
});