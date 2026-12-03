import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import type { LoginInput, CreateUserInput } from '../validators/auth.validator';

const jwtSecret: string = process.env.JWT_SECRET ?? '';

if (!jwtSecret) {
  throw new Error('JWT_SECRET is missing from server .env');
}

export async function login(data: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) return null;

  const validPassword = await bcrypt.compare(data.password, user.passwordHash);

  if (!validPassword) return null;

  const token = jwt.sign(
    { userId: user.id },
    jwtSecret,
    { expiresIn: '1d' },
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: user.employeeId,
    },
  };
}

export async function createUser(data: CreateUserInput) {
  const passwordHash = await bcrypt.hash(data.password, 12);

  return prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      role: data.role,
      employeeId: data.employeeId ?? null,
    },
    select: {
      id: true,
      email: true,
      role: true,
      employeeId: true,
      createdAt: true,
    },
  });
}

