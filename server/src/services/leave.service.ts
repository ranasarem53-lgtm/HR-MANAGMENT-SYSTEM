import { prisma } from '../lib/prisma';
import type { CreateLeaveInput } from '../validators/leave.validator';

export async function getLeaveRequests() {
  return prisma.leaveRequest.findMany({
    include: {
      employee: {
        include: {
          department: true,
        },
      },
    },
    orderBy: {
      submittedDate: 'desc',
    },
  });
}

export async function getEmployeeLeaveRequests(employeeId: number) {
  return prisma.leaveRequest.findMany({
    where: { employeeId },
    include: {
      employee: true,
    },
    orderBy: {
      submittedDate: 'desc',
    },
  });
}

export async function createLeaveRequest(data: CreateLeaveInput) {
  const startDate = new Date(`${data.startDate}T00:00:00.000Z`);
  const endDate = new Date(`${data.endDate}T00:00:00.000Z`);

  return prisma.leaveRequest.create({
    data: {
      employeeId: data.employeeId,
      leaveType: data.leaveType,
      startDate,
      endDate,
      reason: data.reason,
      submittedDate: new Date(),
    },
    include: {
      employee: true,
    },
  });
}

export async function updateLeaveStatus(
  id: number,
  status: 'APPROVED' | 'REJECTED',
) {
  return prisma.leaveRequest.update({
    where: { id },
    data: { status },
    include: {
      employee: true,
    },
  });
}

export async function deleteLeaveRequest(id: number) {
  return prisma.leaveRequest.delete({
    where: { id },
  });
}