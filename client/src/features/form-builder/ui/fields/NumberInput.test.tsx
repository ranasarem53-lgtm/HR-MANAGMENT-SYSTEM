// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NumberInput } from './NumberInput';

afterEach(cleanup);

function Harness({ spy }: { spy: (v: unknown) => void }) {
  const [value, setValue] = useState<unknown>(undefined);
  return (
    <>
      <label htmlFor="n">Age</label>
      <NumberInput
        id="n"
        value={value}
        onBlur={() => {}}
        onChange={(v) => {
          setValue(v);
          spy(v);
        }}
      />
      <button type="button" onClick={() => setValue(undefined)}>
        Reset
      </button>
    </>
  );
}

describe('NumberInput', () => {
  it('keeps non-numeric text visible', async () => {
    const user = userEvent.setup();
    render(<Harness spy={vi.fn()} />);
    await user.type(screen.getByLabelText('Age'), 'abc');
    expect((screen.getByLabelText('Age') as HTMLInputElement).value).toBe('abc');
  });

  it('allows typing decimals character by character', async () => {
    const spy = vi.fn();
    const user = userEvent.setup();
    render(<Harness spy={spy} />);
    await user.type(screen.getByLabelText('Age'), '1.5');
    expect((screen.getByLabelText('Age') as HTMLInputElement).value).toBe('1.5');
    expect(spy).toHaveBeenLastCalledWith(1.5);
  });

  it('allows negative numbers', async () => {
    const spy = vi.fn();
    const user = userEvent.setup();
    render(<Harness spy={spy} />);
    await user.type(screen.getByLabelText('Age'), '-3');
    expect(spy).toHaveBeenLastCalledWith(-3);
  });

  it('clears the text when the value is reset from outside', async () => {
    const user = userEvent.setup();
    render(<Harness spy={vi.fn()} />);
    await user.type(screen.getByLabelText('Age'), 'abc');
    await user.click(screen.getByText('Reset'));
    expect((screen.getByLabelText('Age') as HTMLInputElement).value).toBe('');
  });
});