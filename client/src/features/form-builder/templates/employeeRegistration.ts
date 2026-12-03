/**
 * Employee Registration template.
 *
 * Pure blueprint data: no ids, no names, no timestamps. Conditional rules
 * reference sibling fields via `meta.templateKey`, remapped at
 * instantiation time by createFormFromTemplate.
 */
import type { TemplateDefinition } from './templateTypes';

export const EMPLOYEE_REGISTRATION_TEMPLATE: TemplateDefinition = {
  id: 'employee-registration',
  title: 'Employee Registration',
  description: 'Onboarding form with a role-dependent contract section.',
  fields: [
    {
      type: 'text',
      label: 'Employee name',
      required: true,
      maxLength: 100,
      meta: { templateKey: 'employeeName' },
    },
    {
      type: 'email',
      label: 'Work email',
      required: true,
      meta: { templateKey: 'workEmail' },
    },
    {
      type: 'date',
      label: 'Start date',
      required: true,
      meta: { templateKey: 'startDate' },
    },
    {
      type: 'select',
      label: 'Employment type',
      required: true,
      allowEmpty: false,
      options: [
        { value: 'full-time', label: 'Full time' },
        { value: 'part-time', label: 'Part time' },
        { value: 'contractor', label: 'Contractor' },
      ],
      meta: { templateKey: 'employmentType' },
    },
    {
      // Only contractors have an end date.
      type: 'date',
      label: 'Contract end date',
      meta: { templateKey: 'contractEnd' },
      condition: {
        action: 'show',
        match: 'all',
        rules: [
          {
            fieldId: 'employmentType',
            operator: 'equals',
            value: 'contractor',
          },
        ],
      },
    },
    {
      type: 'textarea',
      label: 'Notes',
      rows: 4,
      maxLength: 300,
      meta: { templateKey: 'notes' },
    },
  ],
};
