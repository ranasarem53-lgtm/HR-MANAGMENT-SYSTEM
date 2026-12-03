import {
  DEFAULT_HR_SETTINGS,
  type HRSettings,
  } from './settings.types';
  
  const STORAGE_KEY = 'hr-management-settings';
  
  function isValidSettings(value: unknown): value is Partial<HRSettings> {
  if (typeof value !== 'object' ||  value === null || Array.isArray(value)) {
  return false;
  }
  
  const data = value as Record<string, unknown>;
  
  return (
  (data.fullName === undefined || typeof data.fullName === 'string') &&
  (data.email === undefined || typeof data.email === 'string') &&
  (data.jobTitle === undefined || typeof data.jobTitle === 'string') &&
  (data.profilePicture === undefined ||
  typeof data.profilePicture === 'string') &&
  (data.language === undefined ||
  data.language === 'en' ||
  data.language === 'ar') &&
  (data.dateFormat === undefined ||
  data.dateFormat === 'DD/MM/YYYY' ||
  data.dateFormat === 'MM/DD/YYYY' ||
  data.dateFormat === 'YYYY-MM-DD') &&
  (data.theme === undefined ||
  data.theme === 'light' ||
  data.theme === 'dark') &&
  (data.leaveNotifications === undefined ||
  typeof data.leaveNotifications === 'boolean') &&
  (data.attendanceNotifications === undefined ||
  typeof data.attendanceNotifications === 'boolean')
  );
  }
  
  export function getHRSettings(): HRSettings {
  try {
  const savedSettings = localStorage.getItem(STORAGE_KEY);
  
  if (!savedSettings) {
    return { ...DEFAULT_HR_SETTINGS };
  }
  
  const parsed: unknown = JSON.parse(savedSettings);
  
  if (!isValidSettings(parsed)) {
    return { ...DEFAULT_HR_SETTINGS };
  }
  
  return {
    ...DEFAULT_HR_SETTINGS,
    ...parsed,
  };
  
  } catch {
  return { ...DEFAULT_HR_SETTINGS };
  }
  }
  
  export function saveHRSettings(settings: HRSettings): boolean {
  try {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  return true;
  } catch {
  return false;
  }
  }
  
  export function resetHRSettings(): boolean {
  try {
  localStorage.removeItem(STORAGE_KEY);
  return true;
  } catch {
  return false;
  }
  }