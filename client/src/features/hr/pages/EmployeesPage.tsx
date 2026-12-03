 import { useEffect, useMemo, useState } from 'react';

import { FormRenderer } from '../../../components/FormRenderer';
import type { FormValues } from '../../form-builder/types/field';

import { getDepartments } from '../api/departmentApi';

import {
  createEmployeeFormDefinition,
  type DepartmentOption,
} from './employeeFormDefinition';

import { useEmployees } from './useEmployees';
import type { Employee, EmployeeStatus } from './useEmployees';

type ModalMode = 'closed' | 'add' | 'edit';

type SortOrder =
  | 'name-asc'
  | 'name-desc'
  | 'newest'
  | 'oldest';

const STATUSES: EmployeeStatus[] = [
  'Active',
  'On Leave',
  'Terminated',
];

const asString = (value: FormValues[string]): string =>
  typeof value === 'string' ? value : '';

function EmployeeFormModal({
  mode,
  initial,
  onClose,
  onSubmitAdd,
  onSubmitEdit,
}: {
  mode: ModalMode;
  initial: Employee | null;
  onClose: () => void;
  onSubmitAdd: (employee: Omit<Employee, 'id'>) => Promise<void>;
  onSubmitEdit: (employee: Employee) => Promise<void>;
}) {
  const [formKey, setFormKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadDepartments = async () => {
      try {
        setDepartmentsLoading(true);

        const result = await getDepartments();

        if (!cancelled) {
          setDepartments(result);
        }
      } catch (error) {
        if (!cancelled) {
          setSubmitError(
            error instanceof Error
              ? error.message
              : 'Failed to load departments',
          );
        }
      } finally {
        if (!cancelled) {
          setDepartmentsLoading(false);
        }
      }
    };

    void loadDepartments();

    return () => {
      cancelled = true;
    };
  }, []);

  const initialValues = useMemo<FormValues>(() => {
    if (mode !== 'edit' || !initial) {
      return {};
    }

    return {
      fullName: initial.fullName,
      email: initial.email,
      department: initial.department,
      position: initial.position,
      joinDate: initial.joinDate,
      status: initial.status,
    };
  }, [mode, initial]);

  const dynamicFormDefinition = useMemo(
    () => createEmployeeFormDefinition(departments),
    [departments],
  );

  if (mode === 'closed') {
    return null;
  }

  const handleSubmit = async (values: FormValues) => {
    const payload = {
      fullName: asString(values.fullName),
      email: asString(values.email),
      department: asString(values.department),
      position: asString(values.position),
      joinDate: asString(values.joinDate),
      status: asString(values.status) as EmployeeStatus,
    };

    setSaving(true);
    setSubmitError(null);

    try {
      if (mode === 'add') {
        await onSubmitAdd(payload);
      } else if (initial) {
        await onSubmitEdit({
          ...payload,
          id: initial.id,
        });
      }

      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Failed to save employee',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="hr-modal-backdrop"
      onClick={saving ? undefined : onClose}
    >
      <div
        className="hr-modal"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'add' ? 'Add employee' : 'Edit employee'}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="hr-modal-head">
          <h2 className="hr-modal-title">
            {mode === 'add'
              ? 'Add Employee'
              : `Edit Employee #${initial?.id ?? ''}`}
          </h2>
 <button
            type="button"
            className="hr-icon-btn"
            onClick={onClose}
            aria-label="Close"
            disabled={saving}
          >
            ✕
          </button>
        </div>

        <div className="hr-modal-body" dir="ltr">
          {submitError && (
            <p role="alert" className="hr-error-message">
              {submitError}
            </p>
          )}

          {departmentsLoading ? (
            <p>Loading departments...</p>
          ) : departments.length === 0 ? (
            <p className="hr-error-message">
              No departments found. Please create a department first.
            </p>
          ) : (
            <>
              {saving && <p>Saving employee...</p>}

              <FormRenderer
                key={`${mode}-${initial?.id ?? 'new'}-${formKey}`}
                form={dynamicFormDefinition}
                initialValues={initialValues}
                onSubmit={handleSubmit}
              />
            </>
          )}
        </div>

        <p className="hr-modal-foot">
          Employee ID is generated automatically on add.

          <button
            type="button"
            className="hr-link-btn"
            onClick={() => {
              setFormKey((current) => current + 1);
              setSubmitError(null);
            }}
            disabled={saving}
          >
            Reset form
          </button>
        </p>
      </div>
    </div>
  );
}

export function EmployeesPage() {
  const {
    employees,
    loading,
    error,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    refreshEmployees,
  } = useEmployees();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [sortOrder, setSortOrder] =
    useState<SortOrder>('name-asc');

  const [modal, setModal] = useState<{
    mode: ModalMode;
    employee: Employee | null;
  }>({
    mode: 'closed',
    employee: null,
  });

  const [confirmDelete, setConfirmDelete] =
    useState<Employee | null>(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const departmentNames = useMemo(
    () =>
      Array.from(
        new Set(employees.map((employee) => employee.department)),
      ).sort((a, b) => a.localeCompare(b)),
    [employees],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = employees.filter((employee) => {
      const matchesSearch =
        query === '' ||
        employee.fullName.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query) ||
        employee.department.toLowerCase().includes(query) ||
        employee.position.toLowerCase().includes(query);

      const matchesDepartment =
        deptFilter === 'all' ||
        employee.department === deptFilter;

      const matchesStatus =
        statusFilter === 'all' ||
        employee.status === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });

    return [...result].sort((a, b) => {
      switch (sortOrder) {
        case 'name-asc':
          return a.fullName.localeCompare(b.fullName);

        case 'name-desc':
          return b.fullName.localeCompare(a.fullName);

        case 'newest':
          return b.joinDate.localeCompare(a.joinDate);

        case 'oldest':
          return a.joinDate.localeCompare(b.joinDate);

        default:
          return 0;
      }
    });
  }, [employees, search, deptFilter, statusFilter, sortOrder]);

  const clearFilters = () => {
    setSearch('');
    setDeptFilter('all');
    setStatusFilter('all');
    setSortOrder('name-asc');
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteEmployee(confirmDelete.id);
      setConfirmDelete(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : 'Failed to delete employee',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="hr-page">
      <article className="hr-card">
        <div className="hr-toolbar">
          <h2 className="hr-card-title">
            Employees ({employees.length})
          </h2>

          <button
            type="button"
            className="hr-btn hr-btn--primary"
            onClick={() =>
              setModal({ mode: 'add', employee: null })
            }
          >
            + Add Employee
          </button>
        </div>

        <div className="hr-filters">
          <input
            type="search"
            className="hr-input"
            placeholder="Search by name, email, department or position…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search employees"
          />

          <select
            className="hr-input"
            value={deptFilter}
            onChange={(event) => setDeptFilter(event.target.value)}
            aria-label="Filter by department"
          >
            <option value="all">All departments</option>

            {departmentNames.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            className="hr-input"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            className="hr-input"
            value={sortOrder}
            onChange={(event) =>
              setSortOrder(event.target.value as SortOrder)
            }
            aria-label="Sort employees"
          >
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
            <option value="newest">Newest employees</option>
            <option value="oldest">Oldest employees</option>
          </select>
        </div>

        {loading ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">⏳</span>
            <strong>Loading employees...</strong>
            <span>Please wait while employee records are loading.</span>
          </div>
        ) : error ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">⚠️</span>
            <strong>Failed to load employees</strong>
            <span>{error}</span>

            <button
              type="button"
              className="hr-btn hr-btn--primary"
              onClick={() => void refreshEmployees()}
            >
              Try again
            </button>
          </div>
        ) : employees.length === 0 ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">👥</span>
            <strong>No employees yet</strong>
            <span>
              Click “Add Employee” to create the first record.
            </span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">🔍</span>
            <strong>No matching employees</strong>
            <span>
              Try a different search term or clear the filters.
            </span>
[01/12/2026 09:14 م] R ❤️: <button
              type="button"
              className="hr-btn hr-btn--ghost"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="hr-table-wrapper">
            <table className="hr-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Join Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      EMP-{String(employee.id).padStart(3, '0')}
                    </td>

                    <td>{employee.fullName}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department}</td>
                    <td>{employee.position}</td>
                    <td>{employee.joinDate}</td>

                    <td>
                      <span
                        className={`hr-badge ${
                          employee.status === 'Active'
                            ? 'hr-badge--green'
                            : employee.status === 'On Leave'
                              ? 'hr-badge--amber'
                              : 'hr-badge--red'
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    <td className="hr-actions-cell">
                      <button
                        type="button"
                        className="hr-icon-btn"
                        aria-label={`Edit ${employee.fullName}`}
                        onClick={() =>
                          setModal({ mode: 'edit', employee })
                        }
                      >
                        ✏️
                      </button>

                      <button
                        type="button"
                        className="hr-icon-btn hr-icon-btn--danger"
                        aria-label={`Delete ${employee.fullName}`}
                        onClick={() => {
                          setDeleteError(null);
                          setConfirmDelete(employee);
                        }}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="hr-table-foot">
          Showing {filtered.length} of {employees.length} employees ·
          changes are saved to the database.
        </p>
      </article>

      <EmployeeFormModal
        mode={modal.mode}
        initial={modal.employee}
        onClose={() =>
          setModal({ mode: 'closed', employee: null })
        }
        onSubmitAdd={addEmployee}
        onSubmitEdit={updateEmployee}
      />

      {confirmDelete && (
        <div
          className="hr-modal-backdrop"
          onClick={() => {
            if (!deleting) {
              setConfirmDelete(null);
              setDeleteError(null);
            }
          }}
        >
          <div
            className="hr-modal hr-modal--sm"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm delete"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hr-modal-head">
              <h2 className="hr-modal-title">
                Delete employee
              </h2>

              <button
 type="button"
                className="hr-icon-btn"
                onClick={() => {
                  setConfirmDelete(null);
                  setDeleteError(null);
                }}
                aria-label="Close"
                disabled={deleting}
              >
                ✕
              </button>
            </div>

            <div className="hr-modal-body">
              <p>
                Are you sure you want to delete{' '}
                <strong>{confirmDelete.fullName}</strong>? This action
                cannot be undone.
              </p>

              {deleteError && (
                <p role="alert" className="hr-error-message">
                  {deleteError}
                </p>
              )}
            </div>

            <div className="hr-modal-actions">
              <button
                type="button"
                className="hr-btn hr-btn--ghost"
                onClick={() => {
                  setConfirmDelete(null);
                  setDeleteError(null);
                }}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="hr-btn hr-btn--danger"
                onClick={() => void handleDelete()}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export type { Employee, EmployeeStatus };
export { STATUSES as EMPLOYEE_STATUSES };