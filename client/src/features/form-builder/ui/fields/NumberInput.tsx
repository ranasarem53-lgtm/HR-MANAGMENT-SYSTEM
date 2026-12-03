import { useState } from 'react';
import { parseNumberInput } from '../../utils/parseNumberInput';

interface NumberInputProps {
  id: string;
  value: unknown;
  onChange: (value: number | string | undefined) => void;
  onBlur: () => void;
  placeholder?: string;
  invalid?: boolean;
  required?: boolean;
  describedBy?: string;
}

function toText(value: unknown): string {
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return value;
  return '';
}

export function NumberInput({
  id,
  value,
  onChange,
  onBlur,
  placeholder,
  invalid,
  required,
  describedBy,
}: NumberInputProps) {
  const [text, setText] = useState(() => toText(value));
  const [prevValue, setPrevValue] = useState(value);

  // If the value changed from outside (for example Reset), update the text
  // only when the current text does not already represent that value.
  if (!Object.is(value, prevValue)) {
    setPrevValue(value);
    if (!Object.is(parseNumberInput(text), value)) {
      setText(toText(value));
    }
  }

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      value={text}
      placeholder={placeholder}
      aria-invalid={invalid}
      aria-required={required}
      aria-describedby={describedBy}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseNumberInput(e.target.value));
      }}
      onBlur={onBlur}
    />
  );
}