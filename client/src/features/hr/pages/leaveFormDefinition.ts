import type { FormDefinition } from '../../form-builder/types/field';
import type { LeaveType } from './useLeaveRequests';

/**
 * Leave request form defined through the existing Form Builder engine
 * (FormDefinition + FormRenderer + Zod validation). Employee selection
 * options are provided dynamically by the page from the live Employees list.
 */
export function buildLeaveFormDefinition(
  employeeOptions: { label: string; value: number }[],
): FormDefinition {
  return {
    id: 'hr-leave-request-form',
    title: 'Leave Request',
    description: 'Submit a new leave request for review.',
    fields: [
      {
        id: 'leave-employee',
        name: 'employeeId',
        type: 'select',
        label: 'Employee',
        required: true,
        placeholder: 'Select employee',
        options: employeeOptions.map((o) => ({ label: o.label, value: String(o.value) })),
        layout: { colSpan: 6 },
      },
      {
        id: 'leave-type',
        name: 'leaveType',
        type: 'select',
        label: 'Leave Type',
        required: true,
        placeholder: 'Select type',
        options: (
          ['Annual', 'Sick', 'Personal', 'Unpaid'] as LeaveType[]
        ).map((t) => ({ label: t, value: t })),
        layout: { colSpan: 6 },
      },
      {
        id: 'leave-start',
        name: 'startDate',
        type: 'date',
        label: 'Start Date',
        required: true,
        layout: { colSpan: 6 },
      },
      {
        id: 'leave-end',
        name: 'endDate',
        type: 'date',
        label: 'End Date',
        required: true,
        layout: { colSpan: 6 },
      },
      {
        id: 'leave-reason',
        name: 'reason',
        type: 'textarea',
        label: 'Reason',
        required: true,
        placeholder: 'Why do you need this leave?',
        rows: 3,
        layout: { colSpan: 12 },
      },
    ],
  };
}
