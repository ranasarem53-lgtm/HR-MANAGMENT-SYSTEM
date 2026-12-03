import { Router } from 'express';

import {
  createLeaveRequestController,
  deleteLeaveRequestController,
  getLeaveRequestsController,
  updateLeaveStatusController,
} from '../controllers/leave.controller';

import {
  authenticate,
  authorize,
} from '../middlewares/auth.middleware';

const router = Router();

// All leave routes require authentication.
router.use(authenticate);

// Employees can submit requests and view their own requests.
router.get('/', getLeaveRequestsController);
router.post('/', createLeaveRequestController);

// Only ADMIN and HR can approve, reject, or delete requests.
router.patch(
  '/:id/status',
  authorize('ADMIN', 'HR'),
  updateLeaveStatusController,
);

router.delete(
  '/:id',
  authorize('ADMIN', 'HR'),
  deleteLeaveRequestController,
);

export default router;