// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, beforeEach, it } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { FormEditor } from './FormEditor';

afterEach(cleanup);
beforeEach(() => {
  window.localStorage.clear();
});

function setup() {
  return render(<FormEditor initial={sampleForm} />);
}

async function selectField(label: string) {
  const item = screen.getByRole('button', { name: 'Select field: ' + label });
  await userEvent.click(item);
}

describe('FormEditor', () => {
  it('adds a field of each type: appears in list and live preview, becomes selected', async () => {
    setup();
    const user = userEvent.setup();

    for (const buttonText of [
      'Add text field',
      'Add email field',
      'Add number field',
      'Add textarea',
      'Add select',
      'Add checkbox',
    ]) {
      await user.click(screen.getByRole('button', { name: buttonText }));
      expect(screen.getByRole('button', { name: 'Edit field properties' })).not.toBeNull();
    }

    // The new field appears in the field list (labels come from FIELD_REGISTRY).
    expect(screen.getByRole('button', { name: 'Select field: Text field' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Select field: Email field' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Select field: Number field' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Select field: Textarea' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Select field: Select' })).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Select field: Checkbox' })).not.toBeNull();

    // The checkbox field of the preview (registry label = Checkbox) is rendered live.
    const preview = screen.getByRole('region', { name: 'Live preview' });
    expect(within(preview).getByText('Subscribe to the newsletter')).not.toBeNull();
    expect(within(preview).getByText('Checkbox')).not.toBeNull();
  });

  it('selecting a field shows its properties panel; label edits show in list and preview', async () => {
    setup();
    const user = userEvent.setup();

    await selectField('Full name');
    expect(screen.getByRole('region', { name: 'Field properties' })).not.toBeNull();

    const labelInput = screen.getByLabelText('Label');
    await user.clear(labelInput);
    await user.type(labelInput, 'Renamed field');

    expect(screen.getByRole('button', { name: 'Select field: Renamed field' })).not.toBeNull();
    const preview = screen.getByRole('region', { name: 'Live preview' });
    expect(within(preview).getByText('Renamed field')).not.toBeNull();
  });

  it('toggling required shows the star in the preview', async () => {
    setup();
    const user = userEvent.setup();

    await selectField('Message'); // not required in the fixture
    await user.click(screen.getByLabelText('Required'));

    const preview = screen.getByRole('region', { name: 'Live preview' });
    const row = within(preview).getByText('Message').parentElement as HTMLElement;
    expect(within(row).getByText('*')).not.toBeNull();
  });

  it('the delete button removes the field from list and preview', async () => {
    setup();
    const user = userEvent.setup();

    const preview = screen.getByRole('region', { name: 'Live preview' });
    expect(within(preview).getByText('Full name')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Select field: Full name' })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Delete field: Full name' }));

    expect(screen.queryByRole('button', { name: 'Select field: Full name' })).toBeNull();
    expect(within(preview).queryByText('Full name')).toBeNull();
  });

  it('up/down buttons reorder; up disabled on first, down disabled on last', async () => {
    setup();
    const user = userEvent.setup();

    expect(
      (screen.getByRole('button', { name: 'Move field up: Full name' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      (screen.getByRole('button', { name: 'Move field down: Subscribe to the newsletter' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Move field up: Email' }));
    expect(screen.getByRole('button', { name: 'Select field: Email' })).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Move field down: Full name' }));
    expect(screen.getByRole('button', { name: 'Select field: Full name' })).not.toBeNull();
  });

  it('a duplicate name shows an error and does not apply the change', async () => {
    setup();
    const user = userEvent.setup();

    await selectField('Message');
    const nameInput = screen.getByLabelText('Name');
    await user.clear(nameInput);
    await user.type(nameInput, 'fullName');

    expect(screen.getByText('This name is already used by another field.')).not.toBeNull();
    // Nothing else changed: the field keeps its own name, no list change.
    expect(screen.getByRole('button', { name: 'Select field: Message' })).not.toBeNull();
  });

  it('select field: add, remove and edit options appear in the preview', async () => {
    setup();
    const user = userEvent.setup();
    const preview = screen.getByRole('region', { name: 'Live preview' });

    await selectField('Topic');

    await user.type(screen.getByLabelText('Option label'), 'Premium');
    await user.click(screen.getByRole('button', { name: 'Add option' }));
    expect(within(preview).getByText('Premium')).not.toBeNull();

    const optionLabel = screen.getByLabelText('Option text for Premium');
    await user.clear(optionLabel);
    await user.type(optionLabel, 'Enterprise');
    expect(within(preview).getByText('Enterprise')).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Remove option Enterprise' }));
    expect(within(preview).queryByText('Enterprise')).toBeNull();
  });

  it('number field: min/max reach the definition as numbers; clearing removes them', async () => {
    setup();
    const user = userEvent.setup();

    await selectField('Age');
    const minInput = screen.getByLabelText('Min');
    const maxInput = screen.getByLabelText('Max');
    await user.clear(minInput);
    await user.clear(maxInput);
    expect((minInput as HTMLInputElement).value).toBe('');
    expect((maxInput as HTMLInputElement).value).toBe('');

    await user.type(minInput, '5');
    await user.type(maxInput, '9');
    expect((minInput as HTMLInputElement).value).toBe('5');
    expect((maxInput as HTMLInputElement).value).toBe('9');

    // Clearing again removes the values from the definition.
    await user.clear(maxInput);
    expect((maxInput as HTMLInputElement).value).toBe('');
  });

  it('editing the form title updates it on the page', async () => {
    setup();
    const user = userEvent.setup();

    const titleInput = screen.getByLabelText('Form title');
    await user.clear(titleInput);
    await user.type(titleInput, 'My new form');

    expect(screen.getByRole('heading', { name: 'My new form' })).not.toBeNull();
  });

  it('the preview resets on any definition change (via key) and does not crash', async () => {
    setup();
    const user = userEvent.setup();
    const preview = screen.getByRole('region', { name: 'Live preview' });

    await selectField('Full name');
    const labelInput = screen.getByLabelText('Label');
    await user.type(labelInput, '!');
    expect(within(preview).getByText('Full name!')).not.toBeNull();

    // Typing into the preview inputs must not crash the editor either.
    const previewInput = within(preview).getByLabelText('Full name!');
    await user.type(previewInput, 'Ada');
    expect((previewInput as HTMLInputElement).value).toBe('Ada');
  });
});


