import { z } from 'zod';

export const attendanceSchema = z.object({
  employeeId: z.number().int().positive(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  checkIn: z.string().nullable(),
  checkOut: z.string().nullable(),
  status: z.enum(['PRESENT', 'LATE', 'ABSENT', 'HALF_DAY']),
});

export type AttendanceInput = z.infer<typeof attendanceSchema>;
