import type { Request, Response } from 'express';
import { attendanceSchema } from '../validators/attendance.validator';
import {
  getAttendance,
  createOrUpdateAttendance,
  deleteAttendance,
} from '../services/attendance.service';

export async function getAttendanceController(_req: Request, res: Response) {
  try {
    const records = await getAttendance();
    return res.status(200).json({ success: true, data: records });
  } catch (error) {
    console.error('Get attendance error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve attendance.',
    });
  }
}

export async function saveAttendanceController(req: Request, res: Response) {
  const validation = attendanceSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten().fieldErrors,
    });
  }

  try {
    const record = await createOrUpdateAttendance(validation.data);
    return res.status(200).json({ success: true, data: record });
  } catch (error) {
    console.error('Save attendance error:', error);

    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? error.code
        : undefined;

    if (code === 'P2003') {
      return res.status(400).json({
        success: false,
        message: 'Employee does not exist.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to save attendance.',
    });
  }
}

export async function deleteAttendanceController(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid attendance ID.',
    });
  }

  try {
    await deleteAttendance(id);
    return res.status(200).json({
      success: true,
      message: 'Attendance record deleted.',
    });
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? error.code
        : undefined;

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found.',
      });
    }
console.error('Delete attendance error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete attendance.',
    });
  }
}
