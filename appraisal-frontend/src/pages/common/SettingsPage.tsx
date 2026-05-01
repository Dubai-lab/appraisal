/**
 * SettingsPage.tsx
 * User settings and preferences
 * NOTE: Uses localStorage for preferences (language, timezone, notifications)
 * These are client-side only settings that don't need backend persistence
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useI18n } from '../../hooks/useI18n';
import styles from './common.module.css';

export const SettingsPage: React.FC = () => {
  const { addNotification } = useNotification();
  const {language, changeLanguage, t } = useI18n();
  const [isLoading, setIsLoading] = React.useState(false);
  const [settings, setSettings] = React.useState({
    emailNotifications: true,
    pushNotifications: false,
    reviewReminders: true,
    weeklyDigest: true,
    language: language,
    timezone: 'UTC',
  });

  const [saveMessage, setSaveMessage] = React.useState('');

  // Load settings from localStorage on mount
  React.useEffect(() => {
    const loadSettings = () => {
      try {
        const savedSettings = localStorage.getItem('userSettings');
        if (savedSettings) {
          setSettings(JSON.parse(savedSettings));
        }
      } catch (error) {
        console.error('Error loading settings from localStorage:', error);
      }
    };

    loadSettings();
  }, []);

  const handleToggle = (key: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }));
  };

  const handleSelectChange = (key: string, value: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
    
    // If language changed, update the i18n system
    if (key === 'language') {
      changeLanguage(value as 'en' | 'rw' | 'fr' | 'sw');
    }
  };

  const handleSave = () => {
    setIsLoading(true);
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
      setSaveMessage(t('settings.savedSuccessfully'));
      addNotification(t('settings.savedSuccessfully'), 'success');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveMessage(t('settings.saveFailed'));
      addNotification(t('settings.saveFailed'), 'error');
      setTimeout(() => setSaveMessage(''), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout pageTitle={t('settings.title')} pageDescription={t('settings.description')}>
      <div className={styles.settingsContainer}>
        {/* Success Message */}
        {saveMessage && <div className={styles.successMessage}>{saveMessage}</div>}

        {/* Notification Preferences */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>{t('settings.notificationPreferences')}</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.emailNotifications')}</div>
                  <div className={styles.settingDesc}>{t('settings.emailNotificationsDesc')}</div>
                </div>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={() => handleToggle('emailNotifications')}
                  />
                  <span className={styles.toggleSwitch}></span>
                </label>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.pushNotifications')}</div>
                  <div className={styles.settingDesc}>{t('settings.pushNotificationsDesc')}</div>
                </div>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={() => handleToggle('pushNotifications')}
                  />
                  <span className={styles.toggleSwitch}></span>
                </label>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.reviewReminders')}</div>
                  <div className={styles.settingDesc}>{t('settings.reviewRemindersDesc')}</div>
                </div>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={settings.reviewReminders}
                    onChange={() => handleToggle('reviewReminders')}
                  />
                  <span className={styles.toggleSwitch}></span>
                </label>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.weeklyDigest')}</div>
                  <div className={styles.settingDesc}>{t('settings.weeklyDigestDesc')}</div>
                </div>
                <label className={styles.toggle}>
                  <input
                    type="checkbox"
                    checked={settings.weeklyDigest}
                    onChange={() => handleToggle('weeklyDigest')}
                  />
                  <span className={styles.toggleSwitch}></span>
                </label>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Display Preferences */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>{t('settings.displayPreferences')}</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.language')}</div>
                  <div className={styles.settingDesc}>{t('settings.languageDesc')}</div>
                </div>
                <select
                  className={styles.select}
                  value={settings.language}
                  onChange={(e) => handleSelectChange('language', e.target.value)}
                >
                  <option value="en">{t('settings.languageEn')}</option>
                  <option value="rw">{t('settings.languageRw')}</option>
                  <option value="fr">{t('settings.languageFr')}</option>
                  <option value="sw">{t('settings.languageSw')}</option>
                </select>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.timezone')}</div>
                  <div className={styles.settingDesc}>{t('settings.timezoneDesc')}</div>
                </div>
                <select
                  className={styles.select}
                  value={settings.timezone}
                  onChange={(e) => handleSelectChange('timezone', e.target.value)}
                >
                  <option value="UTC">UTC / GMT</option>
                  <option value="EST">EST (Eastern)</option>
                  <option value="CST">CST (Central)</option>
                  <option value="MST">MST (Mountain)</option>
                  <option value="PST">PST (Pacific)</option>
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Privacy & Security */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>{t('settings.privacySecurity')}</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.settingsList}>
              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.dataExport')}</div>
                  <div className={styles.settingDesc}>{t('settings.dataExportDesc')}</div>
                </div>
                <button className={styles.actionButtonSmall}>{t('settings.download')}</button>
              </div>

              <div className={styles.settingItem}>
                <div className={styles.settingInfo}>
                  <div className={styles.settingLabel}>{t('settings.deleteAccount')}</div>
                  <div className={styles.settingDesc}>{t('settings.deleteAccountDesc')}</div>
                </div>
                <button
                  className={`${styles.actionButtonSmall} ${styles.danger}`}
                >
                  {t('settings.delete')}
                </button>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Save Button */}
        <div className={styles.settingsActions}>
          <button
            className={styles.saveButton}
            onClick={handleSave}
            disabled={isLoading}
          >
            {isLoading ? '⏳ ' + t('common.loading') : t('settings.saveAllSettings')}
          </button>
        </div>
      </div>
    </Layout>
  );
};
