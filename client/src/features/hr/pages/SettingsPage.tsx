import { useState } from 'react';
import { useHRSettings } from '../settings/useHRSettings';
import type { HRSettings } from '../settings/settings.types';

export default function SettingsPage() {
const { settings, updateSettings, save, reset } = useHRSettings();
const [savedMessage, setSavedMessage] = useState('');


const handleSave = () => {
  const success = save();

  setSavedMessage(
    success
      ? 'Settings saved successfully.'
      : 'Unable to save settings.',
  );

  window.setTimeout(() => setSavedMessage(''), 3000);
};

const handleReset = () => {
  const success = reset();

  setSavedMessage(
    success
      ? 'Settings restored to default.'
      : 'Unable to reset settings.',
  );

  window.setTimeout(() => setSavedMessage(''), 3000);
};

const handleChange = <K extends keyof HRSettings>(
key: K,
value: HRSettings[K],
) => {
updateSettings(key, value);
setSavedMessage('');
};

return (
<div className="settings-page">
<header className="page-header">
<h1>Settings</h1>
<p>Manage your profile and system preferences.</p>
</header>

  {savedMessage && (
    <div className="settings-success" role="status">
      {savedMessage}
    </div>
  )}

  <section className="settings-section">
    <h2>Profile Settings</h2>
    <p>Update your personal information.</p>

    <div className="settings-grid">
      <label>
        Full Name
        <input
          type="text"
          value={settings.fullName}
          onChange={(e) => handleChange('fullName', e.target.value)}
        />
      </label>

      <label>
        Email Address
        <input
          type="email"
          value={settings.email}
          onChange={(e) => handleChange('email', e.target.value)}
        />
      </label>

      <label>
        Job Title
        <input
          type="text"
          value={settings.jobTitle}
          onChange={(e) => handleChange('jobTitle', e.target.value)}
        />
      </label>
    </div>
  </section>

  <section className="settings-section">
    <h2>System Preferences</h2>
    <p>Customize your application experience.</p>

    <div className="settings-grid">
      <label>
        Language
        <select
          value={settings.language}
          onChange={(e) =>
            handleChange('language', e.target.value as HRSettings['language'])
          }
        >
          <option value="en">English</option>
          <option value="ar">Arabic</option>
        </select>
      </label>

      <label>
        Date Format
        <select
          value={settings.dateFormat}
          onChange={(e) =>
            handleChange('dateFormat', e.target.value as HRSettings['dateFormat'])
          }
        >
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        </select>
      </label>

      <label>
        Theme
        <select
          value={settings.theme}
          onChange={(e) =>
            handleChange('theme', e.target.value as HRSettings['theme'])
          }
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </div>
  </section>

  <section className="settings-section">
    <h2>Notification Preferences</h2>
    <p>Choose which notifications you want to receive.</p>

    <label className="settings-toggle">
      <input
        type="checkbox"
        checked={settings.leaveNotifications}
        onChange={(e) =>
          handleChange('leaveNotifications', e.target.checked)
        }
      />
      Leave Request Notifications
    </label>

    <label className="settings-toggle">
      <input
        type="checkbox"
        checked={settings.attendanceNotifications}
        onChange={(e) =>
          handleChange('attendanceNotifications', e.target.checked)
        }
      />
      Attendance Notifications
    </label>
  </section>

  <div className="settings-actions">
    <button type="button" onClick={handleReset} className="reset-button">
      Reset
    </button>

    <button type="button" onClick={handleSave} className="save-button">
      Save Changes
    </button>
  </div>
</div>

);
}