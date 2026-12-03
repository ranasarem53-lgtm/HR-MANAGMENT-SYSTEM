import type {
  FormDefinition,
  SelectOption,
} from '../../form-builder/types/field';

export interface DepartmentOption {
  id: number;
  name: string;
}

export function createEmployeeFormDefinition(
  departments: DepartmentOption[],
): FormDefinition {
  const departmentOptions: SelectOption[] = departments.map(
    (department) => ({
      label: department.name,
      value: department.name,
    }),
  );

  return {
    id: 'hr-employee-form',
    title: 'Employee',
    description: 'Add or update an employee record.',
    fields: [
      {
        id: 'emp-name',
        name: 'fullName',
        type: 'text',
        label: 'Full Name',
        required: true,
        placeholder: 'e.g. Rana Ali',
        minLength: 2,
        layout: { colSpan: 6 },
      },
      {
        id: 'emp-email',
        name: 'email',
        type: 'email',
        label: 'Email',
        required: true,
        placeholder: 'name@company.com',
        layout: { colSpan: 6 },
      },
      {
        id: 'emp-department',
        name: 'department',
        type: 'select',
        label: 'Department',
        required: true,
        placeholder: 'Select department',
        options: departmentOptions,
        layout: { colSpan: 6 },
      },
      {
        id: 'emp-position',
        name: 'position',
        type: 'text',
        label: 'Position',
        required: true,
        placeholder: 'e.g. Software Engineer',
        layout: { colSpan: 6 },
      },
      {
        id: 'emp-join-date',
        name: 'joinDate',
        type: 'date',
        label: 'Join Date',
        required: true,
        layout: { colSpan: 6 },
      },
      {
        id: 'emp-status',
        name: 'status',
        type: 'select',
        label: 'Status',
        required: true,
        placeholder: 'Select status',
        options: [
          { label: 'Active', value: 'Active' },
          { label: 'On Leave', value: 'On Leave' },
          { label: 'Terminated', value: 'Terminated' },
        ],
        layout: { colSpan: 6 },
      },
    ],
  };
}