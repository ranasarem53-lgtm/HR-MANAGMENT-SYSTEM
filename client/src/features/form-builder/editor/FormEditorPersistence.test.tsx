// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { serializeForm } from '../persistence/serializeForm';
import { FormEditor } from './FormEditor';

afterEach(cleanup);

describe('FormEditor persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('editing the form title writes a draft to localStorage', async () => {
    const user = userEvent.setup();
    render(<FormEditor initial={sampleForm} />);

    const titleInput = screen.getByLabelText('Form title');
    await user.clear(titleInput);
    await user.type(titleInput, 'Drafted title');

    await waitFor(() => {
      const raw = window.localStorage.getItem('form-builder:draft:v1');
      expect(raw).not.toBeNull();
      expect(JSON.parse(raw as string).title).toBe('Drafted title');
    });
  });

  it('mounting with a valid saved draft starts from it, not from initial', async () => {
    window.localStorage.setItem(
      'form-builder:draft:v1',
      serializeForm({ ...sampleForm, title: 'Saved draft' }),
    );
    render(<FormEditor initial={sampleForm} />);
    expect(screen.getByRole('heading', { name: 'Saved draft' })).not.toBeNull();
  });

  it('a corrupt draft in localStorage is ignored; starts from initial', () => {
    window.localStorage.setItem('form-builder:draft:v1', '{not json');
    render(<FormEditor initial={sampleForm} />);
    expect(screen.getByRole('heading', { name: sampleForm.title })).not.toBeNull();
  });

  it('Export creates a download via URL.createObjectURL exactly once', async () => {
    const createObjectURL = vi.fn(() => 'blob:fake');
    const revokeObjectURL = vi.fn();
    Object.defineProperty(window.URL, 'createObjectURL', {
      value: createObjectURL,
      configurable: true,
    });
    Object.defineProperty(window.URL, 'revokeObjectURL', {
      value: revokeObjectURL,
      configurable: true,
    });

    const user = userEvent.setup();
    render(<FormEditor initial={sampleForm} />);
    await user.click(screen.getByRole('button', { name: 'Export JSON' }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
  });

  it('importing a valid file replaces title and fields in editor and preview and clears selection', async () => {
    const user = userEvent.setup();
    render(<FormEditor initial={sampleForm} />);

    // Select a field first so we can check that importing clears the selection.
    await user.click(screen.getByRole('button', { name: 'Select field: Full name' }));
    expect(screen.getByRole('region', { name: 'Field properties' })).not.toBeNull();

    const imported = {
      ...sampleForm,
      title: 'Imported form',
      fields: [sampleForm.fields[0]],
    } as typeof sampleForm;

    const input = screen.getByLabelText('Import JSON') as HTMLInputElement;
    await user.upload(input, new File([serializeForm(imported)], 'imp.json'));

    expect(screen.getByRole('heading', { name: 'Imported form' })).not.toBeNull();
    expect(
      screen.getByRole('button', { name: 'Select field: Full name' }),
    ).not.toBeNull();
    const preview = screen.getByRole('region', { name: 'Live preview' });
    expect(preview.querySelector('input[type="checkbox"]')).toBeNull();
    expect(screen.getByText('No field selected.')).not.toBeNull();
  });

  it('importing a corrupt file shows errors and changes nothing', async () => {
    const user = userEvent.setup();
    render(<FormEditor initial={sampleForm} />);

    const input = screen.getByLabelText('Import JSON') as HTMLInputElement;
    await user.upload(input, new File(['{bad'], 'bad.json'));

    expect(screen.getByRole('alert')).not.toBeNull();
    expect(screen.getByRole('heading', { name: sampleForm.title })).not.toBeNull();
  });
});
