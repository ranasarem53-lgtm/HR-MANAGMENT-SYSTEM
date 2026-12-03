 import { useMemo } from 'react';

import { stats } from '../data/hrMockData';

import { useAttendance } from './useAttendance';
import { useEmployees } from './useEmployees';
import { useDepartments } from './useDepartments';
import { useLeaveRequests } from './useLeaveRequests';

export function DashboardPage() {
  const { employees } = useEmployees();
  const { records: attendanceRecords } = useAttendance();
  const { departments } = useDepartments();
  const { requests: leaveRequests } = useLeaveRequests();

  const today = useMemo(() => {
    const now = new Date();

    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');
  }, []);

  const pendingLeaves = leaveRequests.filter(
    (request) => request.status === 'Pending',
  );

  const presentToday = attendanceRecords.filter(
    (record) =>
      record.date === today &&
      (record.status === 'Present' || record.status === 'Late'),
  ).length;

  const latestLeaves = [...pendingLeaves]
    .sort((a, b) => b.id - a.id)
    .slice(0, 4);

  const latestEmployees = [...employees]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const dashboardStats = stats.map((stat) => {
    switch (stat.title) {
      case 'Total Employees':
        return { ...stat, value: String(employees.length) };

      case 'Departments':
        return { ...stat, value: String(departments.length) };

      case 'Present Today':
        return { ...stat, value: String(presentToday) };

      case 'Pending Leave Requests':
        return { ...stat, value: String(pendingLeaves.length) };

      default:
        return stat;
    }
  });

  return (
    <div className="hr-page">
      <section className="hr-stats" aria-label="HR statistics">
        {dashboardStats.map((stat) => (
          <article
            key={stat.id}
            className={`hr-stat hr-stat--${stat.accent}`}
          >
            <div className="hr-stat-top">
              <span className="hr-stat-icon" aria-hidden="true">
                {stat.icon}
              </span>

              <span className="hr-stat-title">{stat.title}</span>
            </div>

            <div className="hr-stat-value">{stat.value}</div>
            <div className="hr-stat-hint">{stat.hint}</div>
          </article>
        ))}
      </section>

      <section className="hr-grid-2">
        <article className="hr-card">
          <h2 className="hr-card-title">Departments Overview</h2>

          {departments.length === 0 ? (
            <p className="hr-empty">No departments found.</p>
          ) : (
            <table className="hr-table">
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Manager</th>
                  <th className="hr-num">Employees</th>
                </tr>
              </thead>

              <tbody>
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td>{department.name}</td>
                    <td>{department.manager ?? '—'}</td>
                    <td className="hr-num">
                      {
                        employees.filter(
                          (employee) =>
                            employee.department === department.name,
                        ).length
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>

        <article className="hr-card">
          <h2 className="hr-card-title">Recent Employees</h2>

          {latestEmployees.length === 0 ? (
            <p className="hr-empty">No employees found.</p>
          ) : (
            <ul className="hr-list">
              {latestEmployees.map((employee) => (
 <li key={employee.id} className="hr-list-row">
                  <span className="hr-avatar hr-avatar--sm">
                    {employee.fullName
                      .trim()
                      .split(/\s+/)
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase()}
                  </span>

                  <span className="hr-list-main">
                    <strong>{employee.fullName}</strong>

                    <small>
                      {employee.position} · {employee.department}
                    </small>
                  </span>

                  <span
                    className={`hr-badge ${
                      employee.status === 'Active'
                        ? 'hr-badge--green'
                        : 'hr-badge--amber'
                    }`}
                  >
                    {employee.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="hr-card">
        <h2 className="hr-card-title">Pending Leave Requests</h2>

        {latestLeaves.length === 0 ? (
          <p className="hr-empty">
            No pending leave requests.
          </p>
        ) : (
          <table className="hr-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {latestLeaves.map((request) => {
                const employee = employees.find(
                  (item) => item.id === request.employeeId,
                );

                return (
                  <tr key={request.id}>
                    <td>
                      {employee?.fullName ?? 'Unknown employee'}
                    </td>
                    <td>{request.leaveType}</td>
                    <td>{request.startDate}</td>
                    <td>{request.endDate}</td>

                    <td>
                      <span className="hr-badge hr-badge--amber">
                        {request.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;