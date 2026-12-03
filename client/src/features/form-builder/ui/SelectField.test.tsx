// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormDefinition } from '../types/field';
import { FormBuilder } from './FormBuilder';

afterEach(cleanup);

const now = '2026-01-01T00:00:00.000Z';
const form: FormDefinition = {
  id: 'select-form',
  title: 'Select',
  createdAt: now,
  updatedAt: now,
  schemaVersion: 1,
  fields: [
    {
      id: 'f-plan',
      type: 'select',
      label: 'Plan',
      name: 'plan',
      required: true,
      options: [
        { value: 'free', label: 'Free' },
        { value: 'pro', label: 'Pro' },
      ],
    },
  ],
};

describe('select field', () => {
  it('starts on an empty option, matching the form state', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    const select = screen.getByLabelText('Plan') as HTMLSelectElement;
    expect(select.value).toBe('');
    expect((select.options[0] as HTMLOptionElement).value).toBe('');
  });

  it('required select shows an error if nothing was chosen', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={onValid} />);
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onValid).not.toHaveBeenCalled();
    expect(document.getElementById('f-plan-error')).not.toBeNull();
  });

  it('passes the chosen value to onValid', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={onValid} />);
    await user.selectOptions(screen.getByLabelText('Plan'), 'pro');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onValid).toHaveBeenCalledWith({ plan: 'pro' });
  });
});