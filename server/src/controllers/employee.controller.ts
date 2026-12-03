import type { Request, Response } from 'express';

import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from '../validators/employee.validator';

import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from '../services/employee.service';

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

function parseId(value: unknown): number | null {
  if (typeof value !== 'string' || value.trim() === '') {
    return null;
  }

  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }

  
  return id;
}

export async function createEmployeeController(
  req: Request,
  res: Response,
) {
  const result = createEmployeeSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid employee data.',
      errors: result.error.flatten(),
    });
  }

  try {
    const employee = await createEmployee(result.data);

    return res.status(201).json({
      success: true,
      message: 'Employee created successfully.',
      data: employee,
    });
  } catch (error) {
    const code = getErrorCode(error);

    if (code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'An employee with this email already exists.',
      });
    }

    if (code === 'P2003') {
      return res.status(400).json({
        success: false,
        message: 'The selected department does not exist.',
      });
    }

    console.error('Create employee error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create employee.',
    });
  }
}

export async function getEmployeesController(
  _req: Request,
  res: Response,
) {
  try {
    const employees = await getEmployees();

    return res.status(200).json({
      success: true,
      data: employees,
    });
  } catch (error) {
    console.error('Get employees error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve employees.',
    });
  }
}

export async function getEmployeeByIdController(
  req: Request,
  res: Response,
) {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid employee ID.',
    });
  }

  try {
    const employee = await getEmployeeById(id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error('Get employee error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve employee.',
    });
  }
}

export async function updateEmployeeController(
  req: Request,
  res: Response,
) {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid employee ID.',
    });
  }

  const result = updateEmployeeSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid employee data.',
      errors: result.error.flatten(),
    });
  }

  try {
    const employee = await updateEmployee(id, result.data);

    return res.status(200).json({
      success: true,
      message: 'Employee updated successfully.',
      data: employee,
    });
  } catch (error) {
    const code = getErrorCode(error);

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    if (code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'An employee with this email already exists.',
      });
    }if (code === 'P2003') {
      return res.status(400).json({
        success: false,
        message: 'The selected department does not exist.',
      });
    }

    console.error('Update employee error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to update employee.',
    });
  }
}

export async function deleteEmployeeController(
  req: Request,
  res: Response,
) {
  const id = parseId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid employee ID.',
    });
  }

  try {
    await deleteEmployee(id);

    return res.status(200).json({
      success: true,
      message: 'Employee deleted successfully.',
    });
  } catch (error) {
    const code = getErrorCode(error);

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Employee not found.',
      });
    }

    console.error('Delete employee error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete employee.',
    });
  }
}
