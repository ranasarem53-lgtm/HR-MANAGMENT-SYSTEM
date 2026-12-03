import type { Request, Response } from 'express';
import { Prisma } from '../generated/prisma/client';
import { loginSchema, createUserSchema } from '../validators/auth.validator';
import { login, createUser } from '../services/auth.service';

export async function loginController(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid email or password format',
      errors: parsed.error.flatten(),
    });
  }

  const result = await login(parsed.data);

  if (!result) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  return res.json({
    success: true,
    data: result,
  });
}

export async function createUserController(req: Request, res: Response) {
  const parsed = createUserSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user data',
      errors: parsed.error.flatten(),
    });
  }

  try {
    const user = await createUser(parsed.data);

    return res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return res.status(409).json({
          success: false,
          message: 'Email is already registered',
        });
      }

      if (error.code === 'P2003') {
        return res.status(400).json({
          success: false,
          message: 'Employee does not exist',
        });
      }
    }

    throw error;
  }
}
