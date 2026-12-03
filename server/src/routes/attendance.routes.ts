import { Router } from 'express';

import {
  getAttendanceController,
  saveAttendanceController,
  deleteAttendanceController,
} from '../controllers/attendance.controller.js';

import {
  authenticate,
  authorize,
} from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate, authorize('ADMIN', 'HR'));

router.get('/', getAttendanceController);
router.post('/', saveAttendanceController);
router.delete('/:id', deleteAttendanceController);

export default router;