import { useCallback, useEffect, useState } from 'react';

export type AttendanceStatus =
  | 'Present'
  | 'Late'
  | 'Absent'
  | 'Half Day';

export interface AttendanceRecord {
  id: number;
  employeeId: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: AttendanceStatus;
}

type ApiStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'HALF_DAY';

interface ApiRecord {
  id: number;
  employeeId: number;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: ApiStatus;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
).replace(/\/$/, '');

const STORAGE_KEY = 'hr_management_auth';

const LATE_AFTER = '09:00';
const HALF_DAY_THRESHOLD = 4;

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

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);

  return hours * 60 + minutes;
}

function isAfter(time: string, comparison: string): boolean {
  return toMinutes(time) > toMinutes(comparison);
}

export function workingHours(
  record: AttendanceRecord,
): number | null {
  if (record.checkIn === null || record.checkOut === null) {
    return null;
  }

  const difference =
    toMinutes(record.checkOut) - toMinutes(record.checkIn);

  if (difference <= 0) return null;

  return Math.round((difference / 60) * 100) / 100;
}

export function deriveStatus(
  checkIn: string | null,
  checkOut: string | null,
): AttendanceStatus {
  if (checkIn === null) return 'Absent';

  const hours =
    checkOut === null
      ? null
      : workingHours({
          id: 0,
          employeeId: 0,
          date: '',
          checkIn,
          checkOut,
          status: 'Present',
        });

  if (hours !== null && hours < HALF_DAY_THRESHOLD) {
    return 'Half Day';
  }

  if (isAfter(checkIn, LATE_AFTER)) {
    return 'Late';
  }

  return 'Present';
}

function toApiStatus(status: AttendanceStatus): ApiStatus {
  const statuses: Record<AttendanceStatus, ApiStatus> = {
    Present: 'PRESENT',
    Late: 'LATE',
    Absent: 'ABSENT',
    'Half Day': 'HALF_DAY',
  };

  return statuses[status];
}

function fromApiStatus(status: ApiStatus): AttendanceStatus {
  const statuses: Record<ApiStatus, AttendanceStatus> = {
    PRESENT: 'Present',
    LATE: 'Late',
    ABSENT: 'Absent',
    HALF_DAY: 'Half Day',
  };

  return statuses[status];
}

function mapRecord(record: ApiRecord): AttendanceRecord {
  return {
    id: record.id,
    employeeId: record.employeeId,
    date: record.date.slice(0, 10),
    checkIn: record.checkIn,
    checkOut: record.checkOut,
    status: fromApiStatus(record.status),
  };
}

async function apiRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAuthToken();

  const response = await fetch(`
    ${API_URL}/api/attendance${path}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
        ...options?.headers,
      },
    },
  );

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    const validationMessage = result.errors
      ? Object.values(result.errors).flat().join(' ')
      : undefined;

    throw new Error(
      result.message ??
        validationMessage ??
        'Attendance API request failed.',
    );
  }

  return result.data as T;
}

export function useAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError(null);
 try {
      const data = await apiRequest<ApiRecord[]>('');

      setRecords(data.map(mapRecord));
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to load attendance records.';

      console.error('Attendance loading error:', error);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRecords();
  }, [loadRecords]);

  const saveRecord = useCallback(
    async (
      employeeId: number,
      date: string,
      checkIn: string | null,
      checkOut: string | null,
      status: AttendanceStatus,
    ) => {
      const saved = await apiRequest<ApiRecord>('', {
        method: 'POST',
        body: JSON.stringify({
          employeeId,
          date,
          checkIn,
          checkOut,
          status: toApiStatus(status),
        }),
      });

      const mapped = mapRecord(saved);

      setRecords((previous) => {
        const exists = previous.some(
          (record) => record.id === mapped.id,
        );

        return exists
          ? previous.map((record) =>
              record.id === mapped.id ? mapped : record,
            )
          : [...previous, mapped];
      });

      return mapped;
    },
    [],
  );

  const checkIn = useCallback(
    async (employeeId: number, date: string, time: string) => {
      const existing = records.find(
        (record) =>
          record.employeeId === employeeId &&
          record.date === date,
      );

      if (existing && existing.checkIn !== null) {
        throw new Error('Employee has already checked in.');
      }

      const checkOutTime = existing?.checkOut ?? null;

      await saveRecord(
        employeeId,
        date,
        time,
        checkOutTime,
        deriveStatus(time, checkOutTime),
      );
    },
    [records, saveRecord],
  );

  const checkOut = useCallback(
    async (employeeId: number, date: string, time: string) => {
      const existing = records.find(
        (record) =>
          record.employeeId === employeeId &&
          record.date === date,
      );

      if (!existing || existing.checkIn === null) {
        throw new Error('Employee must check in first.');
      }

      if (existing.checkOut !== null) {
        throw new Error('Employee has already checked out.');
      }

      await saveRecord(
        employeeId,
        date,
        existing.checkIn,
        time,
        deriveStatus(existing.checkIn, time),
      );
    },
    [records, saveRecord],
  );

  const markAbsent = useCallback(
    async (employeeId: number, date: string) => {
      await saveRecord(
        employeeId,
        date,
        null,
        null,
        'Absent',
      );
    },
    [saveRecord],
  );

  const deleteRecord = useCallback(async (id: number) => {
    await apiRequest<unknown>(`/${id}`, {
      method: 'DELETE',
    });

    setRecords((previous) =>
      previous.filter((record) => record.id !== id),
    );
  }, []);

  const resetToSeed = useCallback(() => {
    void loadRecords();
  }, [loadRecords]);

  return {
    records,
    loading,
    error,
    checkIn,
    checkOut,
    markAbsent,
    deleteRecord,
    resetToSeed,
    reload: loadRecords,
  };
}