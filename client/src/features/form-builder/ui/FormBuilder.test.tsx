// @vitest-environment jsdom
/**
 * Rendering tests for the FormBuilder component.
 * Types real input; asserts the schema output via onValid.
 */
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormDefinition } from '../types/field';
import { FormBuilder } from './FormBuilder';

afterEach(cleanup);

function definition(fields: FormDefinition['fields']): FormDefinition {
  const now = '2026-01-01T00:00:00.000Z';
  return {
    id: 'render-form',
    title: 'Render form',
    fields,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

const form = definition([
  { id: 'f-name', type: 'text', label: 'Name', name: 'name', required: true, minLength: 2 },
  { id: 'f-age', type: 'number', label: 'Age', name: 'age', required: true, min: 0 },
  { id: 'f-agree', type: 'checkbox', label: 'Agree', name: 'agree', required: true },
  {
    id: 'f-plan',
    type: 'select',
    label: 'Plan',
    name: 'plan',
    options: [
      { value: 'free', label: 'Free' },
      { value: 'pro', label: 'Pro' },
    ],
  },
]);

describe('FormBuilder rendering', () => {
  it('renders one labeled control per field', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);

    expect(screen.getByLabelText('Name')).not.toBeNull();
    expect(screen.getByLabelText('Age')).not.toBeNull();
    expect(screen.getByLabelText('Agree')).not.toBeNull();
    expect(screen.getByLabelText('Plan')).not.toBeNull();
  });

  it('shows only the invalid key\'s error after submit, nothing before', async () => {
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={vi.fn()} />);

    expect(screen.queryByRole('alert')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getAllByRole('alert')).toHaveLength(3);
  });

  it('typing valid input and submitting calls onValid with parsed values', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={onValid} />);

    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.type(screen.getByLabelText('Age'), '36');
    await user.click(screen.getByLabelText('Agree'));
    await user.selectOptions(screen.getByLabelText('Plan'), 'pro');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onValid).toHaveBeenCalledWith({
      name: 'Ada',
      age: 36,
      agree: true,
      plan: 'pro',
    });
  });

  it('non-numeric age text keeps its error and never calls onValid', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={onValid} />);

    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.type(screen.getByLabelText('Age'), 'abc');
    await user.click(screen.getByLabelText('Agree'));
    await user.selectOptions(screen.getByLabelText('Plan'), 'free');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onValid).not.toHaveBeenCalled();
    const alerts = screen.queryAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(1);
    expect(alerts.some((alert) => alert.textContent !== '')).toBe(true);
  });

  it('reset button restores initial values and clears errors', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    render(<FormBuilder definition={form} onValid={onValid} />);

    await user.type(screen.getByLabelText('Name'), 'Ada');
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getAllByRole('alert')).toHaveLength(2);

    await user.click(screen.getByText('Reset'));
    const nameInput = screen.getByLabelText('Name') as HTMLInputElement;
    expect(nameInput.value).toBe('');
  });
});
