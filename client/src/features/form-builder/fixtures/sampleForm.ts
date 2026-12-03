/**
 * A valid FormDefinition fixture covering every FieldType, including one
 * field without a `name` (its storage key falls back to its id).
 */
import type { FormDefinition } from '../types/field';

export const sampleForm: FormDefinition = {
  id: 'form-sample-1',
  title: 'Contact & preferences',
  description: 'Sample form used by the unit tests.',
  fields: [
    {
      id: 'f-text',
      type: 'text',
      label: 'Full name',
      name: 'fullName',
      required: true,
      minLength: 2,
      maxLength: 40,
      placeholder: 'Ada Lovelace',
    },
    {
      id: 'f-email',
      type: 'email',
      label: 'Email',
      name: 'email',
      required: true,
      allowedDomains: ['example.com'],
    },
    {
      id: 'f-number',
      type: 'number',
      label: 'Age',
      name: 'age',
      min: 18,
      max: 120,
      integerOnly: true,
    },
    {
      id: 'f-textarea',
      type: 'textarea',
      label: 'Message',
      name: 'message',
      maxLength: 200,
    },
    {
      // No `name`: the storage key must fall back to this id.
      id: 'f-topic',
      type: 'select',
      label: 'Topic',
      allowEmpty: true,
      options: [
        { value: 'support', label: 'Support' },
        { value: 'sales', label: 'Sales' },
        { value: 'other', label: 'Other' },
      ],
    },
    {
      id: 'f-newsletter',
      type: 'checkbox',
      label: 'Subscribe to the newsletter',
      name: 'newsletter',
      required: true,
      checkedValue: 'yes',
    },
  ],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  schemaVersion: 1,
};
