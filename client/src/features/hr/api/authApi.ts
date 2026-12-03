const API_BASE_URL =
  (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') + '/api';

export type UserRole = 'ADMIN' | 'HR' | 'EMPLOYEE';

export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  employeeId: number | null;
}

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: AuthUser;
  };
}

interface LoginInput {
  email: string;
  password: string;
}

export async function loginApi(
  credentials: LoginInput,
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Login failed.');
  }

  return result as LoginResponse;
}