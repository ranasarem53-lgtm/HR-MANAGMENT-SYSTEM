import type { FormDefinition } from '../../form-builder/types/field';

/**
 * Department add/edit form defined through the existing Form Builder
 * engine (FormDefinition schema + FormRenderer + Zod validation).
 */
export const departmentFormDefinition: FormDefinition = {
  id: 'hr-department-form',
  title: 'Department',
  description: 'Add or update a department record.',
  fields: [
    {
      id: 'dep-name',
      name: 'name',
      type: 'text',
      label: 'Department Name',
      required: true,
      placeholder: 'e.g. Engineering',
      minLength: 2,
      layout: { colSpan: 6 },
    },
    {
      id: 'dep-manager',
      name: 'manager',
      type: 'text',
      label: 'Manager',
      required: true,
      placeholder: 'e.g. Rana Ali',
      layout: { colSpan: 6 },
    },
    {
      id: 'dep-description',
      name: 'description',
      type: 'textarea',
      label: 'Description',
      required: true,
      placeholder: 'Short description of the department…',
      rows: 3,
      layout: { colSpan: 12 },
    },
  ],
};
