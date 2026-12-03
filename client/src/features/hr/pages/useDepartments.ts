import { useCallback, useEffect, useState } from 'react';

import {
  getDepartments as fetchDepartments,
  createDepartment as postDepartment,
  updateDepartment as putDepartment,
  deleteDepartment as removeDepartment,
  type DepartmentPayload,
} from '../api/departmentApi';

export interface Department {
  id: number;
  name: string;
  description: string;
  manager: string;
}

interface ApiDepartment {
  id: number;
  name: string;
  description: string | null;
  manager: string | null;
}

function mapDepartment(department: ApiDepartment): Department {
  return {
    id: department.id,
    name: department.name,
    description: department.description ?? '',
    manager: department.manager ?? '',
  };
}

export function useDepartments() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchDepartments();
      setDepartments(data.map(mapDepartment));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load departments',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const addDepartment = useCallback(
    async (department: Omit<Department, 'id'>) => {
      setError(null);

      try {
        const payload: DepartmentPayload = {
          name: department.name,
          description: department.description,
          manager: department.manager,
        };

        const created = await postDepartment(payload);

        setDepartments((current) => [
          ...current,
          mapDepartment(created),
        ]);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to create department',
        );
        throw err;
      }
    },
    [],
  );

  const updateDepartment = useCallback(
    async (department: Department) => {
      setError(null);

      try {
        const payload: DepartmentPayload = {
          name: department.name,
          description: department.description,
          manager: department.manager,
        };

        const updated = await putDepartment(department.id, payload);

        setDepartments((current) =>
          current.map((item) =>
            item.id === department.id ? mapDepartment(updated) : item,
          ),
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Failed to update department',
        );
        throw err;
      }
    },
    [],
  );

  const deleteDepartment = useCallback(async (id: number) => {
    setError(null);

    try {
      await removeDepartment(id);

      setDepartments((current) =>
        current.filter((department) => department.id !== id),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to delete department',
      );
      throw err;
    }
  }, []);

  const resetToSeed = useCallback(() => {
    void loadDepartments();
  }, [loadDepartments]);

  return {
    departments,
    loading,
    error,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    resetToSeed,
    refreshDepartments: loadDepartments,
  };
}