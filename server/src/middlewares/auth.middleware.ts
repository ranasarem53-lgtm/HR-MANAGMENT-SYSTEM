import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const jwtSecret: string = process.env.JWT_SECRET ?? '';

if (!jwtSecret) {
  throw new Error('JWT_SECRET is missing from server .env');
}export interface AuthenticatedRequest extends Request {
  authUser?: {
    id: number;
    email: string;
    role: 'ADMIN' | 'HR' | 'EMPLOYEE';
    employeeId: number | null;
  };
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const authorization = req.headers.authorization;
    const token = authorization?.startsWith('Bearer ')
      ? authorization.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const payload = jwt.verify(token, jwtSecret);

    if (typeof payload === 'string' || typeof payload.userId !== 'number') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token payload',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        role: true,
        employeeId: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication',
      });
    }

    req.authUser = user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
}

export function authorize(...roles: Array<'ADMIN' | 'HR' | 'EMPLOYEE'>) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    if (!req.authUser || !roles.includes(req.authUser.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      });
    }

    next();
  };
}

