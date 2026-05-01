/**
 * SettingsPage.tsx (Admin)
 * Admin system settings and configuration
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAdmin } from '../../hooks/useAdmin';
import styles from './admin.module.css';

export const SettingsPage: React.FC = () => {
  const { 
    updateSettings, 
    updateEmailSettings, 
    updateAppraisalSettings,
    updateAppearanceSettings,
    updateSecuritySettings,
    isLoading 
  } = useAdmin();

  const [settings, setSettings] = React.useState({
    systemName: 'Performance Appraisal System',
    maxUploadSize: 10,
    enableAutoNotifications: true,
    autoNotificationDays: 7,
    sessionTimeout: 30,
    enableAuditLogging: true,
    logRetentionDays: 90,
    maintenanceMode: false,
  });

  const [emailSettings, setEmailSettings] = React.useState({
    host: '',
    port: 587,
    user: '',
    password: '',
    secure: false,
  });

  const [appraisalSettings, setAppraisalSettings] = React.useState({
    startDate: '',
    endDate: '',
    status: 'inactive',
  });

  const [appearanceSettings, setAppearanceSettings] = React.useState({
    themeName: 'light',
    primaryColor: '#007bff',
    logoUrl: '',
    schoolName: '',
    schoolAddress: '',
  });

  const [securitySettings, setSecuritySettings] = React.useState({
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordExpiryDays: 90,
    requireMfa: false,
  });

  const [saveMessage, setSaveMessage] = React.useState('');

  const handleChange = (
    setState: React.Dispatch<any>,
    key: string,
    value: string | number | boolean
  ) => {
    setState((prev: any) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveSettings = async () => {
    try {
      await updateSettings(settings);
      setSaveMessage('✓ Settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('✕ Failed to save settings');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleSaveEmailSettings = async () => {
    try {
      await updateEmailSettings(emailSettings);
      setSaveMessage('✓ Email settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('✕ Failed to save email settings');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleSaveAppraisalSettings = async () => {
    try {
      await updateAppraisalSettings(appraisalSettings);
      setSaveMessage('✓ Appraisal settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('✕ Failed to save appraisal settings');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleSaveAppearanceSettings = async () => {
    try {
      await updateAppearanceSettings(appearanceSettings);
      setSaveMessage('✓ Appearance settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('✕ Failed to save appearance settings');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleSaveSecuritySettings = async () => {
    try {
      await updateSecuritySettings(securitySettings);
      setSaveMessage('✓ Security settings saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('✕ Failed to save security settings');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  return (
    <Layout pageTitle="System Settings" pageDescription="Configure system-wide settings">
      <div className={styles.settingsContainer}>
        {/* Success Message */}
        {saveMessage && <div className={styles.successMessage}>{saveMessage}</div>}

        {/* System Configuration */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>System Configuration</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <label className={styles.label}>System Name</label>
                <input
                  type="text"
                  value={settings.systemName}
                  onChange={(e) => handleChange(setSettings, 'systemName', e.target.value)}
                  className={styles.input}
                  placeholder="Enter system name"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Max Upload Size (MB)</label>
                <input
                  type="number"
                  value={settings.maxUploadSize}
                  onChange={(e) =>
                    handleChange(setSettings, 'maxUploadSize', Number(e.target.value))
                  }
                  className={styles.input}
                  min="1"
                  max="100"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Session Timeout (minutes)</label>
                <input
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) =>
                    handleChange(setSettings, 'sessionTimeout', Number(e.target.value))
                  }
                  className={styles.input}
                  min="5"
                  max="480"
                />
              </div>
            </div>
            <button 
              className={styles.saveButton} 
              onClick={handleSaveSettings}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Saving...' : '💾 Save'}
            </button>
          </CardBody>
        </Card>

        {/* Email Settings */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Email Configuration</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <label className={styles.label}>SMTP Host</label>
                <input
                  type="text"
                  value={emailSettings.host}
                  onChange={(e) => handleChange(setEmailSettings, 'host', e.target.value)}
                  className={styles.input}
                  placeholder="e.g., smtp.gmail.com"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>SMTP Port</label>
                <input
                  type="number"
                  value={emailSettings.port}
                  onChange={(e) => handleChange(setEmailSettings, 'port', Number(e.target.value))}
                  className={styles.input}
                  placeholder="587 or 465"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Email Address</label>
                <input
                  type="email"
                  value={emailSettings.user}
                  onChange={(e) => handleChange(setEmailSettings, 'user', e.target.value)}
                  className={styles.input}
                  placeholder="your-email@example.com"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Password</label>
                <input
                  type="password"
                  value={emailSettings.password}
                  onChange={(e) => handleChange(setEmailSettings, 'password', e.target.value)}
                  className={styles.input}
                  placeholder="SMTP password"
                />
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>Use Secure Connection (TLS/SSL)</div>
                </div>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={emailSettings.secure}
                    onChange={(e) => handleChange(setEmailSettings, 'secure', e.target.checked)}
                  />
                  <span className={styles.toggleSwitch}></span>
                </label>
              </div>
            </div>
            <button 
              className={styles.saveButton} 
              onClick={handleSaveEmailSettings}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Saving...' : '💾 Save'}
            </button>
          </CardBody>
        </Card>

        {/* Appraisal Settings */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Appraisal Settings</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <label className={styles.label}>Appraisal Start Date</label>
                <input
                  type="datetime-local"
                  value={appraisalSettings.startDate}
                  onChange={(e) => handleChange(setAppraisalSettings, 'startDate', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Appraisal End Date</label>
                <input
                  type="datetime-local"
                  value={appraisalSettings.endDate}
                  onChange={(e) => handleChange(setAppraisalSettings, 'endDate', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Status</label>
                <select
                  value={appraisalSettings.status}
                  onChange={(e) => handleChange(setAppraisalSettings, 'status', e.target.value)}
                  className={styles.input}
                >
                  <option value="inactive">Inactive</option>
                  <option value="active">Active</option>
                </select>
              </div>
            </div>
            <button 
              className={styles.saveButton} 
              onClick={handleSaveAppraisalSettings}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Saving...' : '💾 Save'}
            </button>
          </CardBody>
        </Card>

        {/* Appearance Settings */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Appearance Settings</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <label className={styles.label}>Theme</label>
                <select
                  value={appearanceSettings.themeName}
                  onChange={(e) => handleChange(setAppearanceSettings, 'themeName', e.target.value)}
                  className={styles.input}
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Primary Color</label>
                <input
                  type="color"
                  value={appearanceSettings.primaryColor}
                  onChange={(e) => handleChange(setAppearanceSettings, 'primaryColor', e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Logo URL</label>
                <input
                  type="text"
                  value={appearanceSettings.logoUrl}
                  onChange={(e) => handleChange(setAppearanceSettings, 'logoUrl', e.target.value)}
                  className={styles.input}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>School Name</label>
                <input
                  type="text"
                  value={appearanceSettings.schoolName}
                  onChange={(e) => handleChange(setAppearanceSettings, 'schoolName', e.target.value)}
                  className={styles.input}
                  placeholder="Your School Name"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>School Address</label>
                <input
                  type="text"
                  value={appearanceSettings.schoolAddress}
                  onChange={(e) => handleChange(setAppearanceSettings, 'schoolAddress', e.target.value)}
                  className={styles.input}
                  placeholder="123 Main St, City, State"
                />
              </div>
            </div>
            <button 
              className={styles.saveButton} 
              onClick={handleSaveAppearanceSettings}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Saving...' : '💾 Save'}
            </button>
          </CardBody>
        </Card>

        {/* Security Settings */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Security Settings</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <label className={styles.label}>Session Timeout (minutes)</label>
                <input
                  type="number"
                  value={securitySettings.sessionTimeout}
                  onChange={(e) => handleChange(setSecuritySettings, 'sessionTimeout', Number(e.target.value))}
                  className={styles.input}
                  min="5"
                  max="480"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Max Login Attempts</label>
                <input
                  type="number"
                  value={securitySettings.maxLoginAttempts}
                  onChange={(e) => handleChange(setSecuritySettings, 'maxLoginAttempts', Number(e.target.value))}
                  className={styles.input}
                  min="1"
                  max="10"
                />
              </div>

              <div className={styles.settingItem}>
                <label className={styles.label}>Password Expiry (days)</label>
                <input
                  type="number"
                  value={securitySettings.passwordExpiryDays}
                  onChange={(e) => handleChange(setSecuritySettings, 'passwordExpiryDays', Number(e.target.value))}
                  className={styles.input}
                  min="0"
                  max="365"
                />
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>Require Multi-Factor Authentication</div>
                </div>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={securitySettings.requireMfa}
                    onChange={(e) => handleChange(setSecuritySettings, 'requireMfa', e.target.checked)}
                  />
                  <span className={styles.toggleSwitch}></span>
                </label>
              </div>
            </div>
            <button 
              className={styles.saveButton} 
              onClick={handleSaveSecuritySettings}
              disabled={isLoading}
            >
              {isLoading ? '⏳ Saving...' : '💾 Save'}
            </button>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
