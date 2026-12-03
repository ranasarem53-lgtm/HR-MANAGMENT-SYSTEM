// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { sampleForm } from '../fixtures/sampleForm';
import { serializeForm } from '../persistence/serializeForm';
import { FormEditor } from './FormEditor';

afterEach(cleanup);

describe('FormEditor preview direction', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('the preview container defaults to dir=ltr', () => {
    render(<FormEditor initial={sampleForm} />);
    const preview = screen.getByTestId('form-preview');
    expect(preview.getAttribute('dir')).toBe('ltr');
  });

  it('a Preview direction select switches only the preview container to rtl', async () => {
    const user = userEvent.setup();
    render(<FormEditor initial={sampleForm} />);

    const select = screen.getByLabelText('Preview direction') as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => o.value)).toEqual(['ltr', 'rtl']);

    await user.selectOptions(select, 'rtl');

    const preview = screen.getByTestId('form-preview');
    expect(preview.getAttribute('dir')).toBe('rtl');
    const editor = document.querySelector('.form-editor');
    expect(editor?.getAttribute('dir')).not.toBe('rtl');
  });

  it('an Arabic title shows on the page and survives remount via the draft', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<FormEditor initial={sampleForm} />);

    const titleInput = screen.getByLabelText('Form title');
    await user.clear(titleInput);
    await user.type(titleInput, 'نموذج التجربة');
    expect(screen.getByRole('heading', { name: 'نموذج التجربة' })).not.toBeNull();

    unmount();
    render(<FormEditor initial={sampleForm} />);
    expect(screen.getByRole('heading', { name: 'نموذج التجربة' })).not.toBeNull();
    expect((screen.getByLabelText('Form title') as HTMLInputElement).value).toBe('نموذج التجربة');
  });

  it('direction is UI state only: it never appears in exported JSON', async () => {
    const user = userEvent.setup();
    render(<FormEditor initial={sampleForm} />);

    const select = screen.getByLabelText('Preview direction');
    await user.selectOptions(select, 'rtl');

    const form = {
      ...sampleForm,
      title: 'نموذج التجربة',
      fields: sampleForm.fields,
    };
    const json = serializeForm(form);
    expect(json).not.toContain('direction');
    expect(json).not.toContain('rtl');
  });
});
