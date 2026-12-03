const API_BASE_URL =
  (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') + '/api';

const STORAGE_KEY = 'hr_management_auth';

export interface Department {
  id: number;
  name: string;
  description: string;
  manager: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface DepartmentPayload {
  name: string;
  description: string;
  manager: string;
}

function getAuthToken(): string | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return null;

    const session = JSON.parse(stored);

    return session.token ?? null;
  } catch {
    return null;
  }
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAuthToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization:`Bearer ${token}`} : {}),
      ...options?.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? 'Request failed');
  }

  return result.data as T;
}

export function getDepartments(): Promise<Department[]> {
  return request<Department[]>('/departments');
}

export function createDepartment(
  payload: DepartmentPayload,
): Promise<Department> {
  return request<Department>('/departments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateDepartment(
  id: number,
  payload: DepartmentPayload,
): Promise<Department> {
  return request<Department>(`/departments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteDepartment(id: number): Promise<void> {
  return request<void>(`/departments/${id}`, {
    method: 'DELETE',
  });
}