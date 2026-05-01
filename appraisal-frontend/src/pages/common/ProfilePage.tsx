/**
 * ProfilePage.tsx
 * User profile management page
 * Loads current user data from /users/me endpoint
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import usersApi from '../../api/endpoints/users';
import authApi from '../../api/endpoints/auth';
import styles from './common.module.css';

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { addNotification } = useNotification();
  const [isEditing, setIsEditing] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);
  const [showChangePassword, setShowChangePassword] = React.useState(false);
  const [passwordLoading, setPasswordLoading] = React.useState(false);
  const [passwordForm, setPasswordForm] = React.useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [formData, setFormData] = React.useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  // Load current user profile on mount
  React.useEffect(() => {
    const loadProfile = async () => {
      try {
        setIsLoading(true);
        const userData = await usersApi.getProfile();
        setFormData({
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          email: userData.email || '',
          phone: userData.phone || '',
        });
        // Update auth context with latest user data
        updateUser(userData);
      } catch (error) {
        console.error('Error loading profile:', error);
        addNotification('Failed to load profile', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [updateUser, addNotification]);

  // Sync formData when user changes
  React.useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const updatedUser = await usersApi.updateProfile({
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
      });
      // Update auth context with the new user data
      updateUser(updatedUser);
      addNotification('Profile updated successfully', 'success');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      addNotification('Failed to update profile', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addNotification('New passwords do not match', 'error');
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      addNotification('Password must be at least 8 characters long', 'error');
      return;
    }

    setPasswordLoading(true);
    try {
      await authApi.changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      });
      addNotification('Password changed successfully', 'success');
      setShowChangePassword(false);
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Error changing password:', error);
      addNotification('Failed to change password. Check old password and try again.', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <Layout pageTitle="My Profile" pageDescription="Manage your personal information">
      <div className={styles.profileContainer}>
        {isLoading && (
          <div className={styles.loadingMessage}>
            Loading profile data...
          </div>
        )}
        <div className={styles.profileHeader}>
          <div className={styles.avatarSection}>
            <div className={styles.avatar}>{user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}</div>
            <div className={styles.avatarInfo}>
              <h2 className={styles.name}>
                {user?.firstName} {user?.lastName}
              </h2>
              <p className={styles.role}>{user?.role?.name}</p>
              <p className={styles.email}>{user?.email}</p>
            </div>
          </div>
          <button
            className={styles.editButton}
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? '❌ Cancel' : '✏️ Edit Profile'}
          </button>
        </div>

        {/* Profile Information */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Personal Information</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  disabled
                  className={styles.input}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className={styles.input}
                />
              </div>
            </div>
            {isEditing && (
              <div className={styles.formActions}>
                <button 
                  className={styles.saveButton} 
                  onClick={handleSave}
                  disabled={isLoading}
                >
                  {isLoading ? '⏳ Saving...' : '💾 Save Changes'}
                </button>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Account Security */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Account Security</h3>
          </CardHeader>
          <CardBody>
            {!showChangePassword ? (
              <div className={styles.securityItem}>
                <div className={styles.securityInfo}>
                  <div className={styles.securityLabel}>Password</div>
                  <div className={styles.securityDesc}>Update your password regularly for better security</div>
                </div>
                <button 
                  className={styles.actionButtonSmall}
                  onClick={() => setShowChangePassword(true)}
                >
                  Change Password
                </button>
              </div>
            ) : (
              <div className={styles.passwordChangeForm}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Current Password</label>
                  <input
                    type="password"
                    name="oldPassword"
                    value={passwordForm.oldPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter your current password"
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>New Password</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password (min. 8 characters)"
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    className={styles.input}
                  />
                </div>
                <div className={styles.formActions}>
                  <button 
                    className={styles.saveButton}
                    onClick={handleChangePassword}
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? '⏳ Changing...' : '✓ Change Password'}
                  </button>
                  <button 
                    className={styles.cancelButton}
                    onClick={() => {
                      setShowChangePassword(false);
                      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                    disabled={passwordLoading}
                  >
                    ✕ Cancel
                  </button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Account Information */}
        <Card variant="elevated" className={styles.card}>
          <CardHeader>
            <h3 className={styles.cardTitle}>Account Information</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>User ID:</span>
                <span className={styles.infoValue}>{user?.id}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Account Status:</span>
                <span className={styles.infoValue}>{user?.isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Member Since:</span>
                <span className={styles.infoValue}>
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Last Login:</span>
                <span className={styles.infoValue}>
                  {user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'N/A'}
                </span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
