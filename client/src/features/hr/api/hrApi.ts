const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
).replace(/\/$/, '') + '/api';

const STORAGE_KEY = 'hr_management_auth';

export type EmployeeStatus = 'Active' | 'On Leave' | 'Terminated';

export interface Employee {
  id: number;
  fullName: string;
  email: string;
  department: string;
  position: string;
  joinDate: string;
  status: EmployeeStatus;
}

interface ApiEmployee {
  id: number;
  fullName: string;
  email: string;
  position: string;
  joinDate: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  department: {
    id: number;
    name: string;
  };
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: unknown;
}

export interface EmployeePayload {
  fullName: string;
  email: string;
  departmentId: number;
  position: string;
  joinDate: string;
  status: EmployeeStatus;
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

function mapEmployee(employee: ApiEmployee): Employee {
  return {
    id: employee.id,
    fullName: employee.fullName,
    email: employee.email,
    department: employee.department.name,
    position: employee.position,
    joinDate: employee.joinDate.slice(0, 10),
    status:
      employee.status === 'ON_LEAVE'
        ? 'On Leave'
        : employee.status === 'TERMINATED'
          ? 'Terminated'
          : 'Active',
  };
}


function mapPayloadToApi(payload: EmployeePayload) {
  return {
    ...payload,
  };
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
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options?.headers,
    },
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    console.error('API Error Details:', result);

    const details = result.errors
      ? JSON.stringify(result.errors, null, 2)
      : '';

    throw new Error(
      [
        result.message ??
         `Request failed with status ${response.status}`,
        details,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }

  return result.data;
}

export async function getEmployees(): Promise<Employee[]> {
  const employees = await request<ApiEmployee[]>('/employees');

  return employees.map(mapEmployee);
}

export async function createEmployee(
  payload: EmployeePayload,
): Promise<Employee> {
  const employee = await request<ApiEmployee>('/employees', {
    method: 'POST',
    body: JSON.stringify(mapPayloadToApi(payload)),
  });

  return mapEmployee(employee);
}

export async function updateEmployee(
  id: number,
  payload: EmployeePayload,
): Promise<Employee> {
  const employee = await request<ApiEmployee>(`/employees/${id}`, {
    method: 'PUT',
    body: JSON.stringify(mapPayloadToApi(payload)),
  });

  return mapEmployee(employee);
}

export async function deleteEmployee(id: number): Promise<void> {
  await request<unknown>(`/employees/${id}`, {
    method: 'DELETE',
  });
}