 import { useCallback, useEffect, useState } from 'react';

export type LeaveType = 'Annual' | 'Sick' | 'Personal' | 'Unpaid';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface LeaveRequest {
  id: number;
  employeeId: number;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  submittedDate: string;
  status: LeaveStatus;
}

interface ApiLeaveRequest {
  id: number;
  employeeId: number;
  leaveType: 'ANNUAL' | 
'SICK' | 'PERSONAL' | 'UNPAID';
  startDate: string;
  endDate: string;
  reason: string;
  submittedDate: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

const API_BASE_URL =
  (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/$/, '') +
  '/api';

const STORAGE_KEY = 'hr_management_auth';

function getAuthToken(): string | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return null;

    const session: { token?: string } = JSON.parse(stored);

    return session.token ?? null;
  } catch {
    return null;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();

  if (!token) {
    throw new Error('You must log in to continue.');
  }

  const headers = new Headers(options.headers);

  headers.set('Content-Type', 'application/json');
  headers.set('Authorization',` Bearer ${token}`);

  const response = await fetch(`${API_BASE_URL}/leaves${path}`, {
    ...options,
    headers,
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.message ?? 'Leave request operation failed.');
  }

  return result.data;
}

const toDisplayType = (type: ApiLeaveRequest['leaveType']): LeaveType => {
  const types: Record<ApiLeaveRequest['leaveType'], LeaveType> = {
    ANNUAL: 'Annual',
    SICK: 'Sick',
    PERSONAL: 'Personal',
    UNPAID: 'Unpaid',
  };

  return types[type];
};

const toApiType = (type: LeaveType): ApiLeaveRequest['leaveType'] => {
  const types: Record<LeaveType, ApiLeaveRequest['leaveType']> = {
    Annual: 'ANNUAL',
    Sick: 'SICK',
    Personal: 'PERSONAL',
    Unpaid: 'UNPAID',
  };

  return types[type];
};

const toDisplayStatus = (
  status: ApiLeaveRequest['status'],
): LeaveStatus => {
  const statuses: Record<ApiLeaveRequest['status'], LeaveStatus> = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  };

  return statuses[status];
};

function mapRequest(request: ApiLeaveRequest): LeaveRequest {
  return {
    id: request.id,
    employeeId: request.employeeId,
    leaveType: toDisplayType(request.leaveType),
    startDate: request.startDate.slice(0, 10),
    endDate: request.endDate.slice(0, 10),
    reason: request.reason,
    submittedDate: request.submittedDate.slice(0, 10),
    status: toDisplayStatus(request.status),
  };
}

export function leaveDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`).getTime();
  const end = new Date(`${endDate}T00:00:00`).getTime();

  if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
    return 0;
  }

  return Math.round((end - start) / 86400000) + 1;
}

export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean {
  return aStart <= bEnd && bStart <= aEnd;
}

export interface LeaveValidation {
  ok: boolean;
  error?: string;
}

export function useLeaveRequests() {
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest<ApiLeaveRequest[]>('');
 setRequests(data.map(mapRequest));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load leave requests.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const validate = useCallback(
    (
      employeeId: number,
      startDate: string,
      endDate: string,
      excludeId?: number,
    ): LeaveValidation => {
      if (!employeeId ||  !startDate || !endDate) {
        return {
          ok: false,
          error: 'Please complete all required fields.',
        };
      }

      if (endDate < startDate) {
        return {
          ok: false,
          error: 'End date cannot be before the start date.',
        };
      }

      const overlap = requests.find(
        (request) =>
          request.id !== excludeId &&
          request.employeeId === employeeId &&
          request.status !== 'Rejected' &&
          rangesOverlap(
            startDate,
            endDate,
            request.startDate,
            request.endDate,
          ),
      );

      if (overlap) {`
        return {
          ok: false,
         error: Overlaps an existing ${overlap.leaveType} request (${overlap.startDate} → ${overlap.endDate}).,
        }`;
      }

      return { ok: true };
    },
    [requests],
  );

  const addRequest = useCallback(
    async (
      request: Omit<LeaveRequest, 'id' | 'submittedDate' | 'status'>,
    ): Promise<LeaveValidation> => {
      const validation = validate(
        request.employeeId,
        request.startDate,
        request.endDate,
      );

      if (!validation.ok) {
        return validation;
      }

      try {
        const created = await apiRequest<ApiLeaveRequest>('', {
          method: 'POST',
          body: JSON.stringify({
            employeeId: request.employeeId,
            leaveType: toApiType(request.leaveType),
            startDate: request.startDate,
            endDate: request.endDate,
            reason: request.reason,
          }),
        });

        setRequests((previous) => [mapRequest(created), ...previous]);

        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof Error
              ? err.message
              : 'Failed to create leave request.',
        };
      }
    },
    [validate],
  );

  const setStatus = useCallback(
    async (id: number, status: LeaveStatus): Promise<void> => {
      if (status === 'Pending') {
        throw new Error('Reopening leave requests is not supported.');
      }

      const updated = await apiRequest<ApiLeaveRequest>(`/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: status.toUpperCase(),
        }),
      });

      const mapped = mapRequest(updated);

      setRequests((previous) =>
        previous.map((request) =>
          request.id === id ? mapped : request,
        ),
      );
    },
    [],
  );

  const deleteRequest = useCallback(async (id: number): Promise<void> => {
    await apiRequest<unknown>(`/${id}`, {
      method: 'DELETE',
    });

    setRequests((previous) =>
      previous.filter((request) => request.id !== id),
    );
  }, []);

  return {
    requests,
    loading,
    error,
    addRequest,
    validate,
    setStatus,
    deleteRequest,
    reload: loadRequests,
  };
}