import { useCallback, useEffect, useState } from 'react';

import {
  getEmployees as fetchEmployees,
  createEmployee as postEmployee,
  updateEmployee as putEmployee,
  deleteEmployee as removeEmployee,
  type Employee,
  type EmployeePayload,
} from '../api/hrApi';

import { getDepartments } from '../api/departmentApi';

export type { Employee };
export type EmployeeStatus = Employee['status'];

async function getDepartmentIdByName(
  departmentName: string,
): Promise<number> {
  const departments = await getDepartments();

  const department = departments.find(
    (item) => item.name === departmentName,
  );

  if (!department) {
    throw new Error('Please select a valid department');
  }

  return department.id;
}

function toEmployeePayload(
  employee: Omit<Employee, 'id'>,
  departmentId: number,
): EmployeePayload {
  return {
    fullName: employee.fullName,
    email: employee.email,
    departmentId,
    position: employee.position,
    joinDate: employee.joinDate,
    status: employee.status,
  };
}

export function useEmployees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchEmployees();
      setEmployees(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load employees',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshEmployees();
  }, [refreshEmployees]);

  const addEmployee = useCallback(
    async (employee: Omit<Employee, 'id'>) => {
      setError(null);

      try {
        const departmentId = await getDepartmentIdByName(
          employee.department,
        );

        const payload = toEmployeePayload(
          employee,
          departmentId,
        );

        const created = await postEmployee(payload);

        setEmployees((current) => [...current, created]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to create employee',
        );

        throw err;
      }
    },
    [],
  );

  const updateEmployee = useCallback(
    async (employee: Employee) => {
      setError(null);

      try {
        const departmentId = await getDepartmentIdByName(
          employee.department,
        );

        const payload = toEmployeePayload(
          employee,
          departmentId,
        );

        const updated = await putEmployee(
          employee.id,
          payload,
        );

        setEmployees((current) =>
          current.map((item) =>
            item.id === updated.id ? updated : item,
          ),
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to update employee',
        );

        throw err;
      }
    },
    [],
  );

  const deleteEmployee = useCallback(async (id: number) => {
    setError(null);

    try {
      await removeEmployee(id);

      setEmployees((current) =>
        current.filter((item) => item.id !== id),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete employee',
      );

      throw err;
    }
  }, []);

  const resetToSeed = useCallback(() => {
    void refreshEmployees();
  }, [refreshEmployees]);

  return {
    employees,
    loading,
    error,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    resetToSeed,
    refreshEmployees,
  };
}