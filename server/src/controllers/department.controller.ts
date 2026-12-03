 import type { Request, Response } from 'express';

import {
  createDepartmentSchema,
  updateDepartmentSchema,
} from '../validators/department.validator';

import {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
} from '../services/department.service';

function getErrorCode(error: unknown): string | undefined {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    typeof error.code === 'string'
  ) {
    return error.code;
  }

  return undefined;
}

export async function createDepartmentController(
  req: Request,
  res: Response,
) {
  const validation = createDepartmentSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const department = await createDepartment(validation.data);

    return res.status(201).json({
      success: true,
      data: department,
    });
  } catch (error) {
    if (getErrorCode(error) === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A department with this name already exists.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create department.',
    });
  }
}

export async function getDepartmentsController(
  _req: Request,
  res: Response,
) {
  try {
    const departments = await getDepartments();

    return res.status(200).json({
      success: true,
      data: departments,
    });
  }
   catch (error) {
    console.error('Get departments error:', error);
  
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve departments.',
    });
  }
}

export async function getDepartmentByIdController(
  req: Request,
  res: Response,
) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid department ID.',
    });
  }

  try {
    const department = await getDepartmentById(id);

    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: department,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve department.',
    });
  }
}

export async function updateDepartmentController(
  req: Request,
  res: Response,
) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid department ID.',
    });
  }

  const validation = updateDepartmentSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const department = await updateDepartment(id, validation.data);

    return res.status(200).json({
      success: true,
      data: department,
    });
  } catch (error) {
    const code = getErrorCode(error);

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Department not found.',
      });
    }

    if (code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A department with this name already exists.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update department.',
    });
  }
}

export async function deleteDepartmentController(
  req: Request,
  res: Response,
) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid department ID.',
    });
  }

  try {
    await deleteDepartment(id);

    return res.status(200).json({
      success: true,
      message: 'Department deleted successfully.',
    });
  } catch (error) {
    const code = getErrorCode(error);
if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Department not found.',
      });
    }

    if (code === 'P2003') {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete a department that has employees.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete department.',
    });
  }
}