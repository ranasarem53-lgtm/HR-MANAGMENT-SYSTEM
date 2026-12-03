 import { useMemo, useState } from 'react';
import {
  useAttendance,
  workingHours,
  type AttendanceStatus,
} from './useAttendance';
import { useEmployees } from './useEmployees';

type StatusFilter = 'All' | AttendanceStatus;

function getToday(): string {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function getCurrentTime(): string {
  return new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function getBadgeClass(status: AttendanceStatus): string {
  switch (status) {
    case 'Present':
      return 'hr-badge hr-badge--success';
    case 'Late':
      return 'hr-badge hr-badge--warning';
    case 'Absent':
      return 'hr-badge hr-badge--danger';
    case 'Half Day':
      return 'hr-badge hr-badge--info';
    default:
      return 'hr-badge';
  }
}

export function AttendancePage() {
  const { employees } = useEmployees();

  const {
    records,
    loading,
    error,
    checkIn,
    checkOut,
    markAbsent,
    deleteRecord,
    reload,
  } = useAttendance();

  const [selectedDate, setSelectedDate] = useState(getToday);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>('All');
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const todayRecords = useMemo(
    () => records.filter((record) => record.date === selectedDate),
    [records, selectedDate],
  );

  const presentCount = todayRecords.filter(
    (record) => record.status === 'Present',
  ).length;

  const lateCount = todayRecords.filter(
    (record) => record.status === 'Late',
  ).length;

  const absentCount = todayRecords.filter(
    (record) => record.status === 'Absent',
  ).length;

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const employee = employees.find(
        (item) => item.id === record.employeeId,
      );

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        employee?.fullName.toLowerCase().includes(searchText) ||
        employee?.department.toLowerCase().includes(searchText) ||
        employee?.position.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === 'All' || record.status === statusFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        record.date === selectedDate
      );
    });
  }, [records, employees, search, statusFilter, selectedDate]);

  async function handleAction(action: () => Promise<void>) {
    setActionError(null);
    setSaving(true);

    try {
      await action();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1>Attendance</h1>
          <p>Track employee attendance and working hours.</p>
        </div>

        <label className="hr-date-filter">
          <span>Attendance date</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </label>
      </div>

      <div className="hr-stats-grid">
        <article className="hr-stat hr-stat--success">
          <span className="hr-stat__label">Present Today</span>
          <strong className="hr-stat__value">{presentCount}</strong>
        </article>

        <article className="hr-stat hr-stat--warning">
          <span className="hr-stat__label">Late Today</span>
          <strong className="hr-stat__value">{lateCount}</strong>
        </article>
 <article className="hr-stat hr-stat--danger">
          <span className="hr-stat__label">Absent Today</span>
          <strong className="hr-stat__value">{absentCount}</strong>
        </article>

        <article className="hr-stat">
          <span className="hr-stat__label">Total Employees</span>
          <strong className="hr-stat__value">{employees.length}</strong>
        </article>
      </div>

      {error && (
        <div className="hr-card">
          <p role="alert">{error}</p>
          <button
            type="button"
            className="hr-btn hr-btn--primary"
            onClick={() => void reload()}
          >
            Retry
          </button>
        </div>
      )}

      {actionError && (
        <div className="hr-card">
          <p role="alert">{actionError}</p>
        </div>
      )}

      <div className="hr-card">
        <div className="hr-card-header">
          <div>
            <h2>Employee Attendance</h2>
            <p>Record check-in, check-out, or absence.</p>
          </div>
        </div>

        {loading ? (
          <div className="hr-empty-state">
            <p>Loading attendance records...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="hr-empty-state">
            <h3>No employees found</h3>
            <p>Add employees before recording attendance.</p>
          </div>
        ) : (
          <div className="hr-table-wrapper">
            <table className="hr-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => {
                  const record = todayRecords.find(
                    (item) => item.employeeId === employee.id,
                  );

                  return (
                    <tr key={employee.id}>
                      <td>
                        <strong>{employee.fullName}</strong>
                      </td>

                      <td>{employee.department}</td>
                      <td>{employee.position}</td>

                      <td>
                        {record ? (
                          <span className={getBadgeClass(record.status)}>
                            {record.status}
                          </span>
                        ) : (
                          <span className="hr-badge">
                            Not Recorded
                          </span>
                        )}
                      </td>

                      <td>{record?.checkIn ?? '—'}</td>
                      <td>{record?.checkOut ?? '—'}</td>

                      <td>
                        <div className="hr-attendance-actions">
                          {!record && (
                            <>
                              <button
                                type="button"
                                className="hr-btn hr-btn--primary"
                                disabled={saving}
                                onClick={() =>
                                  void handleAction(() =>
                                    checkIn(
                                      employee.id,
                                      selectedDate,
                                      getCurrentTime(),
                                    ),
                                  )
                                }
                              >
                                Check In
                              </button>

                              <button
 type="button"
                                className="hr-btn hr-btn--danger"
                                disabled={saving}
                                onClick={() =>
                                  void handleAction(() =>
                                    markAbsent(employee.id, selectedDate),
                                  )
                                }
                              >
                                Absent
                              </button>
                            </>
                          )}

                          {record &&
                            record.checkIn !== null &&
                            record.checkOut === null && (
                              <button
                                type="button"
                                className="hr-btn hr-btn--primary"
                                disabled={saving}
                                onClick={() =>
                                  void handleAction(() =>
                                    checkOut(
                                      employee.id,
                                      selectedDate,
                                      getCurrentTime(),
                                    ),
                                  )
                                }
                              >
                                Check Out
                              </button>
                            )}

                          {record && (
                            <span className="hr-muted">
                              {record.checkIn === null
                                ? 'No check-in'
                                : record.checkOut !== null
                                  ? 'Completed'
                                  : ''}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="hr-card">
        <div className="hr-card-header">
          <div>
            <h2>Attendance Records</h2>
            <p>Review attendance for the selected date.</p>
          </div>
        </div>

        <div className="hr-toolbar">
          <input
            type="search"
            className="hr-search"
            placeholder="Search employee..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            aria-label="Filter by attendance status"
          >
            <option value="All">All statuses</option>
            <option value="Present">Present</option>
            <option value="Late">Late</option>
            <option value="Absent">Absent</option>
            <option value="Half Day">Half Day</option>
          </select>
        </div>

        {loading ? (
          <div className="hr-empty-state">
            <p>Loading attendance records...</p>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="hr-empty-state">
            <h3>No attendance records</h3>
            <p>No records match the selected date and filters.</p>
          </div>
        ) : (
          <div className="hr-table-wrapper">
            <table className="hr-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Working Hours</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
 <tbody>
                {filteredRecords.map((record) => {
                  const employee = employees.find(
                    (item) => item.id === record.employeeId,
                  );

                  return (
                    <tr key={record.id}>
                      <td>
                        <strong>
                          {employee?.fullName ?? 'Unknown Employee'}
                        </strong>
                      </td>

                      <td>{employee?.department ?? '—'}</td>
                      <td>{record.date}</td>
                      <td>{record.checkIn ?? '—'}</td>
                      <td>{record.checkOut ?? '—'}</td>
                      <td>{workingHours(record) ?? '—'}</td>

                      <td>
                        <span className={getBadgeClass(record.status)}>
                          {record.status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="hr-btn hr-btn--danger"
                          disabled={saving}
                          onClick={() =>
                            void handleAction(() =>
                              deleteRecord(record.id),
                            )
                          }
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default AttendancePage;