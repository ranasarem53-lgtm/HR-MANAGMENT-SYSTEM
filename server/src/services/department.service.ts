import { prisma } from '../lib/prisma';
import type {
  CreateDepartmentInput,
  UpdateDepartmentInput,
} from '../validators/department.validator';

export async function createDepartment(data: CreateDepartmentInput) {
  return prisma.department.create({
    data,
  });
}

export async function getDepartments() {
  return prisma.department.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });
}

export async function getDepartmentById(id: number) {
  return prisma.department.findUnique({
    where: { id },
  });
}

export async function updateDepartment(
  id: number,
  data: UpdateDepartmentInput,
) {
  return prisma.department.update({
    where: { id },
    data,
  });
}

export async function deleteDepartment(id: number) {
  return prisma.department.delete({
    where: { id },
  });
}