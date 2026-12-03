 import { useMemo, useState } from 'react';

import { FormRenderer } from '../../../components/FormRenderer';
import type { FormValues } from '../../form-builder/types/field';

import { buildLeaveFormDefinition } from './leaveFormDefinition';
import { useLeaveRequests } from './useLeaveRequests';
import type {
  LeaveRequest,
  LeaveStatus,
  LeaveType,
} from './useLeaveRequests';
import { leaveDays } from './useLeaveRequests';

import { useEmployees } from './useEmployees';

const TYPES: LeaveType[] = ['Annual', 'Sick', 'Personal', 'Unpaid'];

const STATUSES: LeaveStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
];

const statusBadge = (status: LeaveStatus): string =>
  status === 'Approved'
    ? 'hr-badge--green'
    : status === 'Pending'
      ? 'hr-badge--amber'
      : 'hr-badge--red';

const asString = (value: FormValues[string]): string =>
  typeof value === 'string' ? value : '';

const today = (): string => new Date().toISOString().slice(0, 10);

export function LeaveRequestsPage() {
  const {
    requests,
    loading,
    error,
    addRequest,
    setStatus,
    deleteRequest,
  } = useLeaveRequests();

  const { employees } = useEmployees();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const [confirmDelete, setConfirmDelete] =
    useState<LeaveRequest | null>(null);

  const employeeById = useMemo(() => {
    const map = new Map<number, (typeof employees)[number]>();

    employees.forEach((employee) => {
      map.set(employee.id, employee);
    });

    return map;
  }, [employees]);

  const leaveForm = useMemo(
    () =>
      buildLeaveFormDefinition(
        employees.map((employee) => ({
          label:` ${employee.fullName} — ${employee.department}`,
          value: employee.id,
        })),
      ),
    [employees],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const currentDate = today();

    return requests
      .filter((request) => {
        const employee = employeeById.get(request.employeeId);

        const matchesSearch =
          query === '' ||
          (employee !== undefined &&
            employee.fullName.toLowerCase().includes(query));

        const matchesType =
          typeFilter === 'all' ||
          request.leaveType === typeFilter;

        const matchesStatus =
          statusFilter === 'all' ||
          request.status === statusFilter;

        const matchesDate =
          dateFilter === 'all' ||
          (dateFilter === 'upcoming'
            ? request.endDate >= currentDate
            : request.endDate < currentDate);

        return (
          matchesSearch &&
          matchesType &&
          matchesStatus &&
          matchesDate
        );
      })
      .sort((a, b) => b.id - a.id);
  }, [
    requests,
    employeeById,
    search,
    typeFilter,
    statusFilter,
    dateFilter,
  ]);

  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter(
        (request) => request.status === 'Pending',
      ).length,
      approved: requests.filter(
        (request) => request.status === 'Approved',
      ).length,
      rejected: requests.filter(
        (request) => request.status === 'Rejected',
      ).length,
    }),
    [requests],
  );

  const handleSubmit = async (values: FormValues) => {
    setFormError(null);
    setSubmitting(true);
 try {
      const result = await addRequest({
        employeeId: Number(asString(values.employeeId)),
        leaveType: asString(values.leaveType) as LeaveType,
        startDate: asString(values.startDate),
        endDate: asString(values.endDate),
        reason: asString(values.reason),
      });

      if (!result.ok) {
        setFormError(result.error ?? 'Invalid request.');
        return;
      }

      setShowForm(false);
      setFormKey((key) => key + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    id: number,
    status: LeaveStatus,
  ) => {
    setActionError(null);

    try {
      await setStatus(id, status);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Failed to update leave request.',
      );
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;

    setActionError(null);

    try {
      await deleteRequest(confirmDelete.id);
      setConfirmDelete(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Failed to delete leave request.',
      );
    }
  };

  return (
    <>
      <section className="hr-stats-grid">
        <article className="hr-stat">
          <div className="hr-stat-top">
            <span className="hr-stat-icon">📋</span>
            <span className="hr-stat-title">Total Requests</span>
          </div>
          <div className="hr-stat-value">{stats.total}</div>
        </article>

        <article className="hr-stat hr-stat--amber">
          <div className="hr-stat-top">
            <span className="hr-stat-icon">⏳</span>
            <span className="hr-stat-title">Pending Requests</span>
          </div>
          <div className="hr-stat-value">{stats.pending}</div>
        </article>

        <article className="hr-stat hr-stat--green">
          <div className="hr-stat-top">
            <span className="hr-stat-icon">✅</span>
            <span className="hr-stat-title">Approved Requests</span>
          </div>
          <div className="hr-stat-value">{stats.approved}</div>
        </article>

        <article className="hr-stat hr-stat--violet">
          <div className="hr-stat-top">
            <span className="hr-stat-icon">🚫</span>
            <span className="hr-stat-title">Rejected Requests</span>
          </div>
          <div className="hr-stat-value">{stats.rejected}</div>
        </article>
      </section>

      <article className="hr-card">
        <div className="hr-toolbar">
          <h2 className="hr-card-title">Leave Requests</h2>

          <button
            type="button"
            className="hr-btn hr-btn--primary"
            onClick={() => {
              setFormError(null);
              setShowForm((value) => !value);
            }}
          >
            + New Leave Request
          </button>
        </div>

        {showForm && (
          <div className="hr-leave-form-wrap" dir="ltr">
            <FormRenderer
              key={formKey}
              form={leaveForm}
              onSubmit={handleSubmit}
            />

            {formError !== null && (
              <p className="hr-form-error" role="alert">
                {formError}
              </p>
            )}

            {submitting && <p>Submitting request...</p>}
          </div>
        )}

        {error !== null && (
          <p className="hr-form-error" role="alert">
            {error}
          </p>
        )}

        {actionError !== null && (
          <p className="hr-form-error" role="alert">
            {actionError}
          </p>
        )}

        <div className="hr-filters hr-filters--4">
          <input
            type="search"
            className="hr-input"
            placeholder="Search by employee name..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search leave requests"
          />
 <select
            className="hr-input"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            aria-label="Filter by leave type"
          >
            <option value="all">All types</option>
            {TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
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
            value={dateFilter}
            onChange={(event) => setDateFilter(event.target.value)}
            aria-label="Filter by period"
          >
            <option value="all">All periods</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
        </div>

        {loading ? (
          <div className="hr-empty-state">
            <strong>Loading leave requests...</strong>
          </div>
        ) : filtered.length === 0 ? (
          <div className="hr-empty-state">
            <span className="hr-empty-icon">🌴</span>
            <strong>No leave requests</strong>
            <span>
              Submit a new request using "New Leave Request".
            </span>
          </div>
        ) : (
          <table className="hr-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Employee Name</th>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th className="hr-num">Days</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((request) => {
                const employee = employeeById.get(request.employeeId);

                return (
                  <tr key={request.id}>
                    <td>
                      LV-{String(request.id).padStart(3, '0')}
                    </td>

                    <td>
                      {employee?.fullName ?? `#${request.employeeId}`}
                    </td>

                    <td>{request.leaveType}</td>
                    <td>{request.startDate}</td>
                    <td>{request.endDate}</td>

                    <td className="hr-num">
                      {leaveDays(request.startDate, request.endDate)}
                    </td>

                    <td>{request.submittedDate}</td>

                    <td>
                      <span
                        className={`hr-badge ${statusBadge(request.status)}`}
                      >
                        {request.status}
                      </span>
                    </td>

                    <td className="hr-actions-cell">
                      {request.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            className="hr-btn hr-btn--ghost"
                            onClick={() =>
                              void handleStatusChange(
                                request.id,
                                'Approved',
                              )
                            }
                          >
                            Approve
                          </button>
 <button
                            type="button"
                            className="hr-btn hr-btn--ghost"
                            onClick={() =>
                              void handleStatusChange(
                                request.id,
                                'Rejected',
                              )
                            }
                          >
                            Reject
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        className="hr-icon-btn hr-icon-btn--danger"
                        aria-label="Delete request"
                        onClick={() => setConfirmDelete(request)}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        <p className="hr-table-foot">
          Showing {filtered.length} of {requests.length} requests ·
          connected to the database.
        </p>
      </article>

      {confirmDelete !== null && (
        <div
          className="hr-modal-backdrop"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="hr-modal hr-modal--sm"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm delete"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="hr-modal-head">
              <h2 className="hr-modal-title">Delete request</h2>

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
              <p>
                Delete leave request{' '}
                <strong>
                  LV-{String(confirmDelete.id).padStart(3, '0')}
                </strong>
                ? This action cannot be undone.
              </p>
            </div>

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
                onClick={() => void handleDelete()}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export type { LeaveRequest, LeaveStatus, LeaveType };