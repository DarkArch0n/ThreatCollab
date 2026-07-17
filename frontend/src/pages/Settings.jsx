import { useState } from 'react';
import './Settings.css';
import { THEMES, applyTheme } from '../theme';

export default function Settings() {
  const [settings, setSettings] = useState({
    theme: localStorage.getItem('threatcollab_theme') || 'mocha',
    timezone: 'UTC',
    autoCorrelation: true,
    notifyOnSubmit: true,
    notifyOnApproval: true,
    defaultSeverity: 'medium',
    retentionDays: 90,
  });
  const [saved, setSaved] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setSaved(false);
  };

  const handleThemeSelect = (themeId) => {
    setSettings(prev => ({ ...prev, theme: themeId }));
    applyTheme(themeId);
    localStorage.setItem('threatcollab_theme', themeId);
    setSaved(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    // In a real app, this would save to the backend
    localStorage.setItem('threatcollab_settings', JSON.stringify(settings));
    localStorage.setItem('threatcollab_theme', settings.theme);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="settings-page">
      <h2>Settings and Configuration</h2>

      {saved && (
        <div className="save-message">
          ✓ Settings saved successfully
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="settings-section">
          <h3>Appearance</h3>

          <div className="setting-item theme-setting">
            <div className="setting-info">
              <label>Color Theme</label>
              <p>Choose the color scheme used across the app</p>
            </div>
          </div>
          <div className="theme-grid">
            {THEMES.map((theme) => (
              <button
                type="button"
                key={theme.id}
                className={`theme-option ${settings.theme === theme.id ? 'selected' : ''}`}
                onClick={() => handleThemeSelect(theme.id)}
                aria-pressed={settings.theme === theme.id}
              >
                <span className="theme-swatch">
                  {theme.swatch.map((c, i) => (
                    <span key={i} style={{ background: c }} />
                  ))}
                </span>
                <span className="theme-name">{theme.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="settings-section">
          <h3>General</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="timezone">Timezone</label>
              <p>All timestamps will be displayed in this timezone</p>
            </div>
            <select 
              id="timezone" 
              name="timezone" 
              value={settings.timezone}
              onChange={handleChange}
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="Europe/London">London (GMT)</option>
              <option value="Europe/Paris">Central European (CET)</option>
              <option value="Asia/Tokyo">Japan (JST)</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="defaultSeverity">Default Severity</label>
              <p>Default severity level for new artifacts</p>
            </div>
            <select 
              id="defaultSeverity" 
              name="defaultSeverity" 
              value={settings.defaultSeverity}
              onChange={handleChange}
            >
              <option value="pending">Pending Review</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="retentionDays">Data Retention (days)</label>
              <p>How long to keep artifacts before archiving</p>
            </div>
            <input
              type="number"
              id="retentionDays"
              name="retentionDays"
              value={settings.retentionDays}
              onChange={handleChange}
              min="1"
              max="365"
            />
          </div>
        </div>

        <div className="settings-section">
          <h3>Correlation</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="autoCorrelation">Auto-Correlation</label>
              <p>Automatically correlate new artifacts with existing ones</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                id="autoCorrelation"
                name="autoCorrelation"
                checked={settings.autoCorrelation}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>Notifications</h3>
          
          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="notifyOnSubmit">New Artifact Notifications</label>
              <p>Notify hunt leads when new artifacts are submitted</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                id="notifyOnSubmit"
                name="notifyOnSubmit"
                checked={settings.notifyOnSubmit}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item">
            <div className="setting-info">
              <label htmlFor="notifyOnApproval">Approval Notifications</label>
              <p>Notify analysts when their artifacts are approved/rejected</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                id="notifyOnApproval"
                name="notifyOnApproval"
                checked={settings.notifyOnApproval}
                onChange={handleChange}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>

        <div className="settings-section">
          <h3>About</h3>
          <div className="about-info">
            <p><strong>ThreatCollab</strong></p>
            <p>Version 0.1.0</p>
            <p className="about-desc">Threat Intel Sharing & Collaboration Platform for IR Teams</p>
          </div>
        </div>

        <button type="submit" className="save-btn">
          Save Settings
        </button>
      </form>
    </div>
  );
}
