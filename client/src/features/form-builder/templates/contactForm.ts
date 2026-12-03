/**
 * Contact Form template.
 *
 * Pure blueprint data: no ids, no names, no timestamps. Conditional rules
 * reference sibling fields via `meta.templateKey`, which
 * createFormFromTemplate remaps onto freshly generated field ids.
 */
import type { TemplateDefinition } from './templateTypes';

export const CONTACT_FORM_TEMPLATE: TemplateDefinition = {
  id: 'contact-form',
  title: 'Contact Form',
  description: 'Simple contact form with subject-dependent follow-up.',
  fields: [
    {
      type: 'text',
      label: 'Full name',
      placeholder: 'Ada Lovelace',
      required: true,
      maxLength: 80,
      meta: { templateKey: 'fullName' },
    },
    {
      type: 'email',
      label: 'Email',
      placeholder: 'ada@example.com',
      required: true,
      meta: { templateKey: 'email' },
    },
    {
      type: 'select',
      label: 'Topic',
      required: true,
      allowEmpty: false,
      options: [
        { value: 'support', label: 'Support' },
        { value: 'sales', label: 'Sales' },
        { value: 'other', label: 'Other' },
      ],
      meta: { templateKey: 'topic' },
    },
    {
      type: 'textarea',
      label: 'Message',
      required: true,
      rows: 6,
      maxLength: 500,
      meta: { templateKey: 'message' },
    },
    {
      // Shown only for sales inquiries.
      type: 'number',
      label: 'Company size',
      min: 1,
      integerOnly: true,
      meta: { templateKey: 'companySize' },
      condition: {
        action: 'show',
        match: 'all',
        rules: [
          {
            fieldId: 'topic',
            operator: 'equals',
            value: 'sales',
          },
        ],
      },
    },
  ],
};
