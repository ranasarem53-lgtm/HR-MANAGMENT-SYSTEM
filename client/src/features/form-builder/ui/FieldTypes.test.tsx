// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormDefinition } from '../types/field';
import { FormBuilder } from './FormBuilder';

afterEach(cleanup);

const now = '2026-01-01T00:00:00.000Z';
const form: FormDefinition = {
  id: 'types-form',
  title: 'Types',
  createdAt: now,
  updatedAt: now,
  schemaVersion: 1,
  fields: [
    { id: 'f-text', type: 'text', label: 'Text', name: 'text' },
    { id: 'f-email', type: 'email', label: 'Email', name: 'email' },
    { id: 'f-area', type: 'textarea', label: 'Area', name: 'area' },
  ],
};

describe('field element types', () => {
  it('renders text as input[type=text]', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    const el = screen.getByLabelText('Text');
    expect(el.tagName).toBe('INPUT');
    expect(el.getAttribute('type')).toBe('text');
  });

  it('renders email as input[type=email]', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    const el = screen.getByLabelText('Email');
    expect(el.tagName).toBe('INPUT');
    expect(el.getAttribute('type')).toBe('email');
  });

  it('renders textarea as a textarea', () => {
    render(<FormBuilder definition={form} onValid={vi.fn()} />);
    expect(screen.getByLabelText('Area').tagName).toBe('TEXTAREA');
  });
});