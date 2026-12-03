import { z } from 'zod';

export const createLeaveSchema = z
  .object({
    employeeId: z.number().int().positive(),
    leaveType: z.enum(['ANNUAL', 'SICK', 'PERSONAL', 'UNPAID']),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reason: z.string().trim().min(3).max(500),
  })
  .refine(
    (data) => new Date(data.endDate) >= new Date(data.startDate),
    {
      message: 'End date must be after or equal to start date.',
      path: ['endDate'],
    },
  );

export const updateLeaveStatusSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
});

export type CreateLeaveInput = z.infer<typeof createLeaveSchema>;
export type UpdateLeaveStatusInput = z.infer<
  typeof updateLeaveStatusSchema
>;