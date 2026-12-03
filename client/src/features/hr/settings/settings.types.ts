export type ThemeMode = 'light' | 'dark';

export type DateFormat =
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'YYYY-MM-DD';

export interface HRSettings {
  fullName: string;
  email: string;
  jobTitle: string;
  profilePicture: string;
  language: 'en' | 'ar';
  dateFormat: DateFormat;
  theme: ThemeMode;
  leaveNotifications: boolean;
  attendanceNotifications: boolean;
}

export const DEFAULT_HR_SETTINGS: HRSettings = {
  fullName: 'HR Administrator',
  email: 'admin@example.com',
  jobTitle: 'HR Manager',
  profilePicture: '',
  language: 'en',
  dateFormat: 'DD/MM/YYYY',
  theme: 'light',
  leaveNotifications: true,
  attendanceNotifications: true,
};