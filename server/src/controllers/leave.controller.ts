 import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middlewares/auth.middleware';

import {
  createLeaveSchema,
  updateLeaveStatusSchema,
} from '../validators/leave.validator';

import {
  createLeaveRequest,
  deleteLeaveRequest,
  getEmployeeLeaveRequests,
  getLeaveRequests,
  updateLeaveStatus,
} from '../services/leave.service';

export async function getLeaveRequestsController(
  req: AuthenticatedRequest,
  res: Response,
) {
  try {
    if (req.authUser?.role === 'EMPLOYEE') {
      if (req.authUser.employeeId === null) {
        return res.status(403).json({
          success: false,
          message: 'No employee profile is linked to this account.',
        });
      }

      const requests = await getEmployeeLeaveRequests(
        req.authUser.employeeId,
      );

      return res.status(200).json({
        success: true,
        data: requests,
      });
    }

    const requests = await getLeaveRequests();

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error('Get leave requests error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve leave requests.',
    });
  }
}

export async function createLeaveRequestController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const validation = createLeaveSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const employeeId =
      req.authUser?.role === 'EMPLOYEE'
        ? req.authUser.employeeId
        : validation.data.employeeId;

    if (employeeId === null || employeeId === undefined) {
      return res.status(403).json({
        success: false,
        message: 'No employee profile is linked to this account.',
      });
    }

    const request = await createLeaveRequest({
      ...validation.data,
      employeeId,
    });

    return res.status(201).json({
      success: true,
      data: request,
    });
  } catch (error) {
    console.error('Create leave request error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create leave request.',
    });
  }
}

export async function updateLeaveStatusController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid leave request ID.',
    });
  }

  const validation = updateLeaveStatusSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const request = await updateLeaveStatus(id, validation.data.status);

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    console.error('Update leave status error:', error);

    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? error.code
        : undefined;

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update leave request.',
    });
  }
}

export async function deleteLeaveRequestController(
  req: AuthenticatedRequest,
  res: Response,
) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid leave request ID.',
    });
  }

  try {
    await deleteLeaveRequest(id);

    return res.status(200).json({
      success: true,
      message: 'Leave request deleted.',
    });
  } catch (error) {
    console.error('Delete leave request error:', error);
 const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? error.code
        : undefined;

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete leave request.',
    });
  }
}