// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormDefinition } from '../types/field';
import { FormBuilder } from './FormBuilder';

afterEach(cleanup);

const now = '2026-01-01T00:00:00.000Z';
const form: FormDefinition = {
  id: 'meta-form',
  title: 'Meta',
  createdAt: now,
  updatedAt: now,
  schemaVersion: 1,
  fields: [
    {
      id: 'f-name',
      type: 'text',
      label: 'Name',
      name: 'name',
      required: true,
      description: 'Your full name',
      maxLength: 5,
    },
    { id: 'f-email', type: 'email', label: 'Email', name: 'email', required: true },
  ],
};

describe('field metadata', () => {
  it('marks required fields with aria-required', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    expect(screen.getByLabelText('Name').getAttribute('aria-required')).toBe('true');
  });

  it('shows the description and links it to the control', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    expect(screen.getByText('Your full name')).not.toBeNull();
    const describedBy = screen.getByLabelText('Name').getAttribute('aria-describedby');
    expect(describedBy).toContain('f-name-desc');
  });

  it('passes maxLength to the input', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    expect(screen.getByLabelText('Name').getAttribute('maxlength')).toBe('5');
  });

  it('shows our own error for a bad email instead of the browser bubble', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={onValid} />);
    await user.type(screen.getByLabelText('Email'), 'abc');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onValid).not.toHaveBeenCalled();
    expect(document.getElementById('f-email-error')).not.toBeNull();
  });
});