import { Router } from 'express';

import {
  createEmployeeController,
  getEmployeesController,
  getEmployeeByIdController,
  updateEmployeeController,
  deleteEmployeeController,
} from '../controllers/employee.controller';

import {
  authenticate,
  authorize,
} from '../middlewares/auth.middleware';

const router = Router();

// All employee routes require authentication.
// Only ADMIN and HR can manage employees.
router.use(authenticate, authorize('ADMIN', 'HR'));

router.post('/', createEmployeeController);
router.get('/', getEmployeesController);
router.get('/:id', getEmployeeByIdController);
router.put('/:id', updateEmployeeController);
router.delete('/:id', deleteEmployeeController);

export default router;