import { Router } from 'express';
import {
  loginController,
  createUserController,
} from '../controllers/auth.controller.js';
import {
  authenticate,
  authorize,
} from '../middlewares/auth.middleware.js';

const router = Router();

router.post('/login', loginController);

router.post(
  '/users',
  authenticate,
  authorize('ADMIN'),
  createUserController,
);

export default router;
