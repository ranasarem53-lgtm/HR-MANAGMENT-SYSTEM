 import { useMemo, useState } from 'react';

import { FormRenderer } from '../../../components/FormRenderer';
import type { FormValues } from '../../form-builder/types/field';

import { departmentFormDefinition } from './departmentFormDefinition';
import { useDepartments } from './useDepartments';
import type { Department } from './useDepartments';
import { useEmployees } from './useEmployees';

type ModalMode = 'closed' | 'add' | 'edit';
type SortOption = 'name-asc' | 'name-desc' | 'newest' | 'oldest';

const asString = (value: FormValues[string]): string =>
  typeof value === 'string' ? value : '';

interface DepartmentFormModalProps {
  mode: ModalMode;
  initial?: Department | null;
  onClose: () => void;
  onSubmitAdd: (dept: Omit<Department, 'id'>) => Promise<void>;
  onSubmitEdit: (dept: Department) => Promise<void>;
}

function DepartmentFormModal({
  mode,
  initial,
  onClose,
  onSubmitAdd,
  onSubmitEdit,
}: DepartmentFormModalProps) {
  const [formKey, setFormKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  if (mode === 'closed') return null;

  const handleSubmit = async (values: FormValues) => {
    const payload = {
      name: asString(values.name).trim(),
      manager: asString(values.manager).trim(),
      description: asString(values.description).trim(),
    };

    if (!payload.name || !payload.manager || !payload.description) {
      setSubmitError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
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
          : 'Failed to save department.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hr-modal-backdrop" onClick={onClose}>
      <div
        className="hr-modal"
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'add' ? 'Add department' : 'Edit department'}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="hr-modal-head">
          <h2 className="hr-modal-title">
            {mode === 'add'
              ? 'Add Department'
              : `Edit Department #${initial?.id ?? ''}`}
          </h2>

          <button
            type="button"
            className="hr-icon-btn"
            onClick={onClose}
            aria-label="Close"
            disabled={submitting}
          >
            ✕
          </button>
        </div>

        <div className="hr-modal-body" dir="ltr">
          <FormRenderer
            key={`
              mode === 'edit'
                ? edit-${initial?.id}-${formKey}
                : add-${formKey}
            `}
            form={departmentFormDefinition}
            onSubmit={handleSubmit}
          />

          {submitError && (
            <p role="alert" className="hr-error">
              {submitError}
            </p>
          )}

          {submitting && (
            <p className="hr-modal-foot">
              Saving department...
            </p>
          )}
        </div>

        <p className="hr-modal-foot">
          Department ID is generated automatically.

          <button
            type="button"
            className="hr-link-btn"
            onClick={() => setFormKey((key) => key + 1)}
            disabled={submitting}
          >
            Reset form
          </button>
        </p>
      </div>
    </div>
  );
}

export function DepartmentsPage() {
  const {
    departments,
    loading,
    error,
    addDepartment,
    updateDepartment,
    deleteDepartment,
  } = useDepartments();

  const { employees } = useEmployees();

  const [search, setSearch] = useState('');

  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
 const [modal, setModal] = useState<{
    mode: ModalMode;
    dept: Department | null;
  }>({
    mode: 'closed',
    dept: null,
  });

  const [confirmDelete, setConfirmDelete] =
    useState<Department | null>(null);

  const [actionError, setActionError] = useState<string | null>(null);

  const employeeCount = useMemo(() => {
    const counts = new Map<string, number>();

    employees.forEach((employee) => {
      counts.set(
        employee.department,
        (counts.get(employee.department) ?? 0) + 1,
      );
    });

    return counts;
  }, [employees]);

  const linkedEmployees = (dept: Department): number =>
    employeeCount.get(dept.name) ?? 0;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return departments
      .filter(
        (dept) =>
          dept.name.toLowerCase().includes(query) ||
          dept.manager.toLowerCase().includes(query) ||
          dept.description.toLowerCase().includes(query),
      )
      .sort((a, b) => {
        switch (sortBy) {
          case 'name-desc':
            return b.name.localeCompare(a.name);

          case 'newest':
            return b.id - a.id;

          case 'oldest':
            return a.id - b.id;

          default:
            return a.name.localeCompare(b.name);
        }
      });
  }, [departments, search, sortBy]);

  const handleDelete = async (department: Department) => {
    setActionError(null);

    if (linkedEmployees(department) > 0) {
      setActionError(
        'Please reassign this department employees before deleting it.',
      );
      return;
    }

    try {
      await deleteDepartment(department.id);
      setConfirmDelete(null);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Failed to delete department.',
      );
    }
  };

  return (
    <div className="hr-page">
      <article className="hr-card">
        <div className="hr-toolbar">
          <h2 className="hr-card-title">
            Departments ({departments.length})
          </h2>

          <button
            type="button"
            className="hr-btn hr-btn--primary"
            onClick={() => {
              setActionError(null);
              setModal({ mode: 'add', dept: null });
            }}
          >
            + Add Department
          </button>
        </div>

        <div className="hr-filters hr-filters--2">
          <input
            type="search"
            className="hr-input"
            placeholder="Search departments by name, manager or description…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search departments"
          />

          <select
            className="hr-input"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value as SortOption)
            }
            aria-label="Sort departments"
          >
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {error && (
          <div className="hr-error" role="alert">
            {error}
          </div>
        )}

        {actionError && (
          <div className="hr-error" role="alert">
            {actionError}
          </div>
        )}

        {loading ? (
          <div className="hr-empty-state">
            <strong>Loading departments...</strong>
          </div>
        ) : departments.length === 0 ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">🏢</span>
            <strong>No departments yet</strong>
 <span>
              Click “Add Department” to create the first one.
            </span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">🔍</span>
            <strong>No matching departments</strong>
            <span>Try a different search term.</span>

            <button
              type="button"
              className="hr-btn hr-btn--ghost"
              onClick={() => setSearch('')}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="hr-dept-grid">
            {filtered.map((dept) => (
              <article key={dept.id} className="hr-dept-card">
                <div className="hr-dept-head">
                  <span className="hr-dept-icon">🏢</span>

                  <div className="hr-dept-title">
                    <strong>{dept.name}</strong>
                    <small>
                      DEP-{String(dept.id).padStart(3, '0')}
                    </small>
                  </div>

                  <span className="hr-badge hr-badge--green">
                    {linkedEmployees(dept)} employees
                  </span>
                </div>

                <p className="hr-dept-desc">
                  {dept.description}
                </p>

                <div className="hr-dept-manager">
                  <span className="hr-avatar hr-avatar--sm">
                    {dept.manager
                      .split(' ')
                      .map((part) => part[0] ?? '')
                      .join('')}
                  </span>

                  <span className="hr-dept-manager-meta">
                    <strong>{dept.manager}</strong>
                    <small>Manager</small>
                  </span>
                </div>

                <div className="hr-dept-actions">
                  <button
                    type="button"
                    className="hr-btn hr-btn--ghost"
                    onClick={() => {
                      setActionError(null);
                      setModal({ mode: 'edit', dept });
                    }}
                  >
                    ✏️ Edit
                  </button>

                  <button
                    type="button"
                    className="hr-btn hr-btn--ghost"
                    onClick={() => {
                      setActionError(null);
                      setConfirmDelete(dept);
                    }}
                  >
                    🗑 Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="hr-table-foot">
          Showing {filtered.length} of {departments.length} departments ·
          changes are saved to the database.
        </p>
      </article>

      <DepartmentFormModal
        mode={modal.mode}
        initial={modal.dept}
        onClose={() =>
          setModal({ mode: 'closed', dept: null })
        }
        onSubmitAdd={addDepartment}
        onSubmitEdit={updateDepartment}
      />

      {confirmDelete && (
        <div
          className="hr-modal-backdrop"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="hr-modal hr-modal--sm"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm delete department"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hr-modal-head">
              <h2 className="hr-modal-title">
                Delete department
              </h2>

              <button
                type="button"
                className="hr-icon-btn"
                onClick={() => setConfirmDelete(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>
             <div className="hr-modal-body">
              {linkedEmployees(confirmDelete) > 0 ? (
                <>
                  <p>
                    <strong>{confirmDelete.name}</strong> still has{' '}
                    <strong>
                      {linkedEmployees(confirmDelete)} employee(s)
                    </strong>{' '}
                    linked to it.
                  </p>

                  <p>
                    You must reassign these employees to another existing
                    department before deleting this department.
                  </p>

                  <div className="hr-modal-actions">
                    <button
                      type="button"
                      className="hr-btn hr-btn--ghost"
                      onClick={() => setConfirmDelete(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p>
                    Are you sure you want to delete{' '}
                    <strong>{confirmDelete.name}</strong>? This action
                    cannot be undone.
                  </p>

                  <div className="hr-modal-actions">
                    <button
                      type="button"
                      className="hr-btn hr-btn--ghost"
                      onClick={() => setConfirmDelete(null)}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="hr-btn hr-btn--danger"
                      onClick={() => void handleDelete(confirmDelete)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}

              {actionError && (
                <p className="hr-error" role="alert">
                  {actionError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}