// @vitest-environment jsdom
/**
 * Conditional Logic Runtime tests: field values drive evaluateConditions,
 * the FormBuilder shows/hides fields live, values survive visibility
 * changes, and hidden fields never produce validation errors.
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
    id: 'conditional-form',
    title: 'Conditional form',
    fields,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  };
}

const baseForm = definition([
  { id: 'f-country', type: 'text', label: 'Country', name: 'country' },
  {
    id: 'f-city',
    type: 'text',
    label: 'City',
    name: 'city',
    condition: {
      action: 'show',
      match: 'all',
      rules: [
        { fieldId: 'f-country', operator: 'equals', value: 'Egypt' },
      ],
    },
  },
]);

describe('FormBuilder conditional runtime', () => {
  it('hides a field whose show-condition does not match, then shows it when it does', async () => {
    const user = userEvent.setup();
    render(<FormBuilder definition={baseForm} onValid={vi.fn()} />);

    expect(screen.queryByLabelText('City')).toBeNull();

    await user.type(screen.getByLabelText('Country'), 'Egypt');
    expect(screen.getByLabelText('City')).not.toBeNull();

    // Value change back hides it again — live re-evaluation.
    await user.type(screen.getByLabelText('Country'), 'X');
    expect(screen.queryByLabelText('City')).toBeNull();
  });

  it('keeps the hidden field value: typing, hiding, re-showing restores it', async () => {
    const user = userEvent.setup();
    render(<FormBuilder definition={baseForm} onValid={vi.fn()} />);

    await user.type(screen.getByLabelText('Country'), 'Egypt');
    await user.type(screen.getByLabelText('City'), 'Cairo');

    // Change country so the city field hides.
    const country = screen.getByLabelText('Country') as HTMLInputElement;
    await user.clear(country);
    await user.type(country, 'Jordan');
    expect(screen.queryByLabelText('City')).toBeNull();

    // Back to Egypt: the previously typed city value is preserved.
    await user.clear(country);
    await user.type(country, 'Egypt');
    const city = screen.getByLabelText('City') as HTMLInputElement;
    expect(city.value).toBe('Cairo');
  });

  it('hide action hides the field when the rule matches', async () => {
    const user = userEvent.setup();
    const form = definition([
      { id: 'f-a', type: 'text', label: 'A', name: 'a' },
      {
        id: 'f-b',
        type: 'text',
        label: 'B',
        name: 'b',
        condition: {
          action: 'hide',
          match: 'all',
          rules: [{ fieldId: 'f-a', operator: 'equals', value: 'go' }],
        },
      },
    ]);
    render(<FormBuilder definition={form} onValid={vi.fn()} />);

    expect(screen.getByLabelText('B')).not.toBeNull();
    await user.type(screen.getByLabelText('A'), 'go');
    expect(screen.queryByLabelText('B')).toBeNull();
  });

  it('notEquals, contains, isEmpty and isNotEmpty operators work', async () => {
    const user = userEvent.setup();
    const form = definition([
      { id: 'f-src', type: 'text', label: 'Source', name: 'src' },
      {
        id: 'f-ne',
        type: 'text',
        label: 'NotEq',
        name: 'ne',
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'f-src', operator: 'notEquals', value: 'x' }],
        },
      },
      {
        id: 'f-co',
        type: 'text',
        label: 'Contains',
        name: 'co',
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'f-src', operator: 'contains', value: 'mail' }],
        },
      },
      {
        id: 'f-ie',
        type: 'text',
        label: 'IsEmpty',
        name: 'ie',
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'f-src', operator: 'isEmpty' }],
        },
      },
      {
        id: 'f-in',
        type: 'text',
        label: 'IsNotEmpty',
        name: 'in',
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'f-src', operator: 'isNotEmpty' }],
        },
      },
    ]);
    render(<FormBuilder definition={form} onValid={vi.fn()} />);

    // src empty: NotEq + IsEmpty visible, Contains and IsNotEmpty hidden.
    expect(screen.getByLabelText('NotEq')).not.toBeNull();
    expect(screen.getByLabelText('IsEmpty')).not.toBeNull();
    expect(screen.queryByLabelText('Contains')).toBeNull();
    expect(screen.queryByLabelText('IsNotEmpty')).toBeNull();

    await user.type(screen.getByLabelText('Source'), 'gmail');
    expect(screen.getByLabelText('Contains')).not.toBeNull();
    expect(screen.getByLabelText('IsNotEmpty')).not.toBeNull();
    expect(screen.queryByLabelText('IsEmpty')).toBeNull();

    // notEquals('x'): typing an unrelated suffix keeps the field visible;
    // typing exactly 'x' (equals) hides it.
    const source = screen.getByLabelText('Source') as HTMLInputElement;
    await user.clear(source);
    await user.type(source, 'x');
    expect(screen.queryByLabelText('NotEq')).toBeNull();
  });

  it('match all requires every rule, match any requires one rule', async () => {
    const user = userEvent.setup();
    const form = definition([
      { id: 'f-p', type: 'text', label: 'P', name: 'p' },
      { id: 'f-q', type: 'text', label: 'Q', name: 'q' },
      {
        id: 'f-all',
        type: 'text',
        label: 'AllField',
        name: 'allf',
        condition: {
          action: 'show',
          match: 'all',
          rules: [
            { fieldId: 'f-p', operator: 'equals', value: '1' },
            { fieldId: 'f-q', operator: 'equals', value: '2' },
          ],
        },
      },
      {
        id: 'f-any',
        type: 'text',
        label: 'AnyField',
        name: 'anyf',
        condition: {
          action: 'show',
          match: 'any',
          rules: [
            { fieldId: 'f-p', operator: 'equals', value: '1' },
            { fieldId: 'f-q', operator: 'equals', value: '2' },
          ],
        },
      },
    ]);
    render(<FormBuilder definition={form} onValid={vi.fn()} />);

    expect(screen.queryByLabelText('AllField')).toBeNull();
    expect(screen.queryByLabelText('AnyField')).toBeNull();

    await user.type(screen.getByLabelText('P'), '1');
    // any: one rule matches. all: still missing the second rule.
    expect(screen.queryByLabelText('AllField')).toBeNull();
    expect(screen.getByLabelText('AnyField')).not.toBeNull();

    await user.type(screen.getByLabelText('Q'), '2');
    expect(screen.getByLabelText('AllField')).not.toBeNull();
  });

  it('hidden fields never show validation errors on submit', async () => {
    const onValid = vi.fn();
    const user = userEvent.setup();
    const form = definition([
      {
        id: 'f-gate',
        type: 'text',
        label: 'Gate',
        name: 'gate',
        required: true,
      },
      {
        id: 'f-extra',
        type: 'text',
        label: 'Extra',
        name: 'extra',
        required: true,
        condition: {
          action: 'show',
          match: 'all',
          rules: [{ fieldId: 'f-gate', operator: 'equals', value: 'open' }],
        },
      },
    ]);
    render(<FormBuilder definition={form} onValid={onValid} />);

    // Gate is visible and required: submitting with it empty must fail.
    // Extra is hidden: it must not block the submit and must not show an
    // error of its own.
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(
      screen.getByLabelText('Gate').closest('div')
        ?.querySelector('[role="alert"]'),
    ).not.toBeNull();
    expect(
      screen.queryByLabelText('Extra'),
    ).toBeNull();
    expect(onValid).not.toHaveBeenCalled();

    // Fill the visible required field: Extra appears (required, still
    // empty) so the submit must fail again — for Extra, not Gate.
    await user.type(screen.getByLabelText('Gate'), 'open');
    expect(screen.getByLabelText('Extra')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(
      screen.getByLabelText('Extra').closest('div')
        ?.querySelector('[role="alert"]'),
    ).not.toBeNull();
    expect(
      screen.getByLabelText('Gate').closest('div')
        ?.querySelector('[role="alert"]'),
    ).toBeNull();
    expect(onValid).not.toHaveBeenCalled();

    // Fill both: the submit finally succeeds.
    await user.type(screen.getByLabelText('Extra'), 'value');
    await user.click(screen.getByRole('button', { name: 'Submit' }));

    expect(onValid).toHaveBeenCalledWith({ gate: 'open', extra: 'value' });
  });
});
