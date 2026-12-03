// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { serializeForm } from '../persistence/serializeForm';
import { FormFileControls } from './FormFileControls';

afterEach(cleanup);

function getInput(): HTMLInputElement {
  // The hidden input is linked to the Import JSON button through a label.
  return screen.getByLabelText('Import JSON') as HTMLInputElement;
}

describe('FormFileControls', () => {
  it('Export button calls onExport', async () => {
    const onExport = vi.fn();
    render(<FormFileControls onExport={onExport} onImport={() => { }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Export JSON' }));
    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it('a valid JSON file calls onImport with the parsed form and shows no errors', async () => {
    const onImport = vi.fn();
    const user = userEvent.setup();
    render(<FormFileControls onExport={() => { }} onImport={onImport} />);

    const file = new File([serializeForm(sampleForm)], 'a.json', {
      type: 'application/json',
    });
    await user.upload(getInput(), file);

    expect(onImport).toHaveBeenCalledTimes(1);
    expect(onImport).toHaveBeenCalledWith(sampleForm);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('a corrupt file does not call onImport and shows an alert list', async () => {
    const onImport = vi.fn();
    const user = userEvent.setup();
    render(<FormFileControls onExport={() => { }} onImport={onImport} />);

    const file = new File(['this is not json'], 'broken.json', { type: 'application/json' });
    await user.upload(getInput(), file);

    expect(onImport).not.toHaveBeenCalled();
    const alert = screen.getByRole('alert');
    expect(alert.querySelectorAll('li').length).toBeGreaterThanOrEqual(1);
  });

  it('a valid file after a corrupt one clears the errors', async () => {
    const onImport = vi.fn();
    const user = userEvent.setup();
    render(<FormFileControls onExport={() => { }} onImport={onImport} />);

    await user.upload(
      getInput(),
      new File(['nope'], 'broken.json', { type: 'application/json' }),
    );
    expect(screen.getByRole('alert')).not.toBeNull();

    await user.upload(
      getInput(),
      new File([serializeForm(sampleForm)], 'good.json', { type: 'application/json' }),
    );
    expect(screen.queryByRole('alert')).toBeNull();
    expect(onImport).toHaveBeenCalledTimes(1);
  });
});
