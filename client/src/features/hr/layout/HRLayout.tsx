import { useState } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '../auth/AuthContext';

export interface NavItem {
  id: string;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '▦' },
  { id: 'employees', label: 'Employees', icon: '♟' },
  { id: 'departments', label: 'Departments', icon: '▤' },
  { id: 'attendance', label: 'Attendance', icon: '◷' },
  { id: 'leaves', label: 'Leave Requests', icon: '▱' },
  { id: 'form-builder', label: 'Form Builder', icon: '▧' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
];

interface HRLayoutProps {
  active: string;
  onNavigate: (id: string) => void;
  children: ReactNode;
}

export function HRLayout({
  active,
  onNavigate,
  children,
}: HRLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, logout } = useAuth();

  const savedTheme = localStorage.getItem('hr-management-settings');

  let theme: 'light' | 'dark' = 'light';

  if (savedTheme) {
    try {
      const parsedSettings = JSON.parse(savedTheme);
      theme = parsedSettings.theme === 'dark' ? 'dark' : 'light';
    } catch {
      theme = 'light';
    }
  }

  const isEmployee = user?.role === 'EMPLOYEE';

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (isEmployee) {
      return ['dashboard', 'leaves'].includes(item.id);
    }

    return true;
  });

  const email = user?.email ?? 'User';

  const initials = email
    .split('@')[0]
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const roleLabel =
    user?.role === 'ADMIN'
      ? 'Administrator'
      : user?.role === 'HR'
        ? 'HR Manager'
        : 'Employee';

  return (
    <div className={`hr-app ${theme === 'dark' ? 'hr-app--dark' : ''}`}>
      <aside
        className={`hr-sidebar ${sidebarOpen ? 'hr-sidebar--open' : ''}`}
        aria-label="HR navigation"
      >
        <div className="hr-sidebar-brand">
          <span className="hr-sidebar-logo">◆</span>
          <span className="hr-sidebar-title">HR System</span>
        </div>

        <nav className="hr-sidebar-nav">
          {visibleNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`hr-nav-item ${
                active === item.id ? 'hr-nav-item--active' : ''
              }`}
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
            >
              <span className="hr-nav-icon" aria-hidden="true">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="hr-sidebar-footer">
          HR Management v0.1
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="hr-sidebar-backdrop"
          aria-label="Close menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="hr-content">
        <header className="hr-header">
          <button
            type="button"
            className="hr-burger"
            aria-label="Toggle navigation"
            onClick={() => setSidebarOpen((value) => !value)}
          >
            ☰
          </button>

          <h1 className="hr-header-title">
            HR Management System
          </h1>

          <div className="hr-user" title={email}>
            <span className="hr-avatar">
              {initials || 'U'}
            </span>

            <span className="hr-user-meta">
              <span className="hr-user-name">
                {email}
              </span>

              <span className="hr-user-role">
                {roleLabel}
              </span>
            </span>
<button
              type="button"
              onClick={logout}
              className="hr-logout-button"
              title="Sign out"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="hr-main">
          {children}
        </main>
      </div>
    </div>
  );
}