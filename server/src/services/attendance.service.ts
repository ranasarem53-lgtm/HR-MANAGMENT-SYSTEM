import { prisma } from '../lib/prisma';
import type { AttendanceInput } from '../validators/attendance.validator';

export async function getAttendance() {
  return prisma.attendanceRecord.findMany({
    include: { employee: true },
    orderBy: { date: 'desc' },
  });
}

export async function createOrUpdateAttendance(data: AttendanceInput) {
  const date = new Date(data.date + 'T00:00:00.000Z');

  return prisma.attendanceRecord.upsert({
    where: {
      employeeId_date: {
        employeeId: data.employeeId,
        date,
      },
    },
    create: {
      employeeId: data.employeeId,
      date,
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      status: data.status,
    },
    update: {
      checkIn: data.checkIn,
      checkOut: data.checkOut,
      status: data.status,
    },
    include: { employee: true },
  });
}

export async function deleteAttendance(id: number) {
  return prisma.attendanceRecord.delete({
    where: { id },
  });
}
