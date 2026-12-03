import { Router } from 'express';

import {
  createDepartmentController,
  getDepartmentsController,
  getDepartmentByIdController,
  updateDepartmentController,
  deleteDepartmentController,
} from '../controllers/department.controller';

import {
  authenticate,
  authorize,
} from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate, authorize('ADMIN', 'HR'));

router.post('/', createDepartmentController);
router.get('/', getDepartmentsController);
router.get('/:id', getDepartmentByIdController);
router.put('/:id', updateDepartmentController);
router.delete('/:id', deleteDepartmentController);

export default router;