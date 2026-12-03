import { prisma } from '../lib/prisma';
import type {
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from '../validators/employee.validator';

function toPrismaStatus(
  status: CreateEmployeeInput['status'],
): 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED' {
  switch (status) {
    case 'On Leave':
      return 'ON_LEAVE';

    case 'Terminated':
      return 'TERMINATED';

    case 'Active':
    default:
      return 'ACTIVE';
  }
}

export async function createEmployee(data: CreateEmployeeInput) {
  return prisma.employee.create({
    data: {
      fullName: data.fullName,
      email: data.email,
      position: data.position,
      joinDate: new Date(data.joinDate + 'T00:00:00.000Z'),
      status: toPrismaStatus(data.status),
      department: {
        connect: { id: data.departmentId },
      },
    },
    include: {
      department: true,
    },
  });
}

export async function getEmployees() {
  return prisma.employee.findMany({
    include: {
      department: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getEmployeeById(id: number) {
  return prisma.employee.findUnique({
    where: { id },
    include: {
      department: true,
    },
  });
}

export async function updateEmployee(
  id: number,
  data: UpdateEmployeeInput,
) {
  return prisma.employee.update({
    where: { id },
    data: {
      fullName: data.fullName,
      email: data.email,
      position: data.position,
      joinDate: new Date(data.joinDate + 'T00:00:00.000Z'),
      ...(data.status !== undefined
        ? { status: toPrismaStatus(data.status) }
        : {}),
      department: {
        connect: { id: data.departmentId },
      },
    },
    include: {
      department: true,
    },
  });
}

export async function deleteEmployee(id: number) {
  return prisma.employee.delete({
    where: { id },
  });
}