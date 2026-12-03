import { z } from 'zod';

export const createEmployeeSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required'),

  email: z.string().trim().email('Invalid email address'),

  departmentId: z.number().int().positive(
    'Please select a valid department',
  ),

  position: z.string().trim().min(1, 'Position is required'),

  joinDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format')
    .refine((value) => {
      const date = new Date(value + 'T00:00:00.000Z');

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      );
    }, 'Invalid join date'),

  status: z
    .enum(['Active', 'On Leave', 'Terminated'])
    .optional(),
});

export const updateEmployeeSchema = createEmployeeSchema;

export type CreateEmployeeInput = z.infer<
  typeof createEmployeeSchema
>;

export type UpdateEmployeeInput = z.infer<
  typeof updateEmployeeSchema
>;

