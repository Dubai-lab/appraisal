/**
 * EditUserPage.tsx
 * Admin page for editing user information
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { RoleBadge } from '../../components/ui/Badge';
import usersApi from '../../api/endpoints/users';
import type { User } from '../../types/user.types';
import styles from './admin.module.css';

interface EditUserFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export const EditUserPage = () => {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<EditUserFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  // Load user data on mount
  useEffect(() => {
    const loadUser = async () => {
      if (!userId) {
        setError('User ID not provided');
        setIsLoadingUser(false);
        return;
      }
      try {
        setIsLoadingUser(true);
        const userData = await usersApi.getById(userId);
        setUser(userData);
        setFormData({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          phone: userData.phone || '',
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load user';
        setError(message);
      } finally {
        setIsLoadingUser(false);
      }
    };
    loadUser();
  }, [userId]);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  if (isLoadingUser) {
    return (
      <Layout pageTitle="Edit User" pageDescription="Loading user data">
        <div className={styles.pageContainer}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </Layout>
    );
  }

  if (error || !user) {
    return (
      <Layout pageTitle="Edit User" pageDescription="User not found">
        <div className={styles.pageContainer}>
          <div className={styles.errorMessage} style={{ marginTop: '2rem' }}>
            ✕ {error || 'User not found'}
          </div>
          <button
            className={styles.secondaryButton}
            onClick={() => navigate('/admin/users')}
            style={{ marginTop: '1rem' }}
          >
            ← Back to Users
          </button>
        </div>
      </Layout>
    );
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      if (!userId) throw new Error('User ID not available');
      await usersApi.update(userId, formData);

      setSuccessMessage('User updated successfully!');
      
      setTimeout(() => {
        navigate('/admin/users');
      }, 2000);
    } catch (error) {
      console.error('Error updating user:', error);
      setErrors({
        submit: 'Failed to update user. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    setIsLoading(true);
    try {
      if (!userId) throw new Error('User ID not available');
      await usersApi.delete(userId);

      setSuccessMessage('User deleted successfully!');
      
      setTimeout(() => {
        navigate('/admin/users');
      }, 2000);
    } catch (error) {
      console.error('Error deleting user:', error);
      setErrors({
        submit: 'Failed to delete user. Please try again.',
      });
    } finally {
      setIsLoading(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (touched[name as keyof EditUserFormData]) {
      setTouched({ ...touched, [name]: true });
    }
  };

  const handleBlur = (field: keyof EditUserFormData) => {
    setTouched({ ...touched, [field]: true });
  };

  return (
    <Layout pageTitle="Edit User" pageDescription={`Editing ${user.firstName} ${user.lastName}`}>
      <div className={styles.pageContainer}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Edit User</h1>
            <p>Update user information and settings</p>
          </div>
          <button
            className={styles.secondaryButton}
            onClick={() => navigate('/admin/users')}
          >
            ← Back to Users
          </button>
        </div>

        <div className={styles.formGrid}>
          <Card variant="elevated">
            <CardHeader>
              <h3>User Information</h3>
            </CardHeader>
            <CardBody>
              {successMessage && (
                <div className={styles.successMessage}>
                  ✓ {successMessage}
                </div>
              )}

              {errors.submit && (
                <div className={styles.errorMessage}>
                  ✕ {errors.submit}
                </div>
              )}

              <form onSubmit={handleSubmit} className={styles.form}>
                {/* First Name */}
                <div className={styles.formGroup}>
                  <label htmlFor="firstName" className={styles.label}>
                    First Name <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    onBlur={() => handleBlur('firstName')}
                    className={`${styles.input} ${
                      touched.firstName && errors.firstName ? styles.inputError : ''
                    }`}
                    disabled={isLoading}
                  />
                  {touched.firstName && errors.firstName && (
                    <span className={styles.errorText}>{errors.firstName}</span>
                  )}
                </div>

                {/* Last Name */}
                <div className={styles.formGroup}>
                  <label htmlFor="lastName" className={styles.label}>
                    Last Name <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    onBlur={() => handleBlur('lastName')}
                    className={`${styles.input} ${
                      touched.lastName && errors.lastName ? styles.inputError : ''
                    }`}
                    disabled={isLoading}
                  />
                  {touched.lastName && errors.lastName && (
                    <span className={styles.errorText}>{errors.lastName}</span>
                  )}
                </div>

                {/* Email */}
                <div className={styles.formGroup}>
                  <label htmlFor="email" className={styles.label}>
                    Email Address <span className={styles.required}>*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onBlur={() => handleBlur('email')}
                    className={`${styles.input} ${
                      touched.email && errors.email ? styles.inputError : ''
                    }`}
                    disabled={isLoading}
                  />
                  {touched.email && errors.email && (
                    <span className={styles.errorText}>{errors.email}</span>
                  )}
                </div>

                {/* Phone Number */}
                <div className={styles.formGroup}>
                  <label htmlFor="phone" className={styles.label}>
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone || ''}
                    onChange={handleInputChange}
                    onBlur={() => handleBlur('phone')}
                    className={styles.input}
                    disabled={isLoading}
                  />
                </div>

                {/* Form Actions */}
                <div className={styles.formActions}>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={isLoading}
                  >
                    {isLoading ? '⏳ Saving...' : '✓ Save Changes'}
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => navigate('/admin/users')}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </CardBody>
          </Card>

          {/* User Details Panel */}
          <Card variant="outlined">
            <CardHeader>
              <h3>User Details</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.detailsList}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Email:</span>
                  <span className={styles.detailValue}>{user.email}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Role:</span>
                  <RoleBadge role={user.role?.name || 'USER'} />
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Department:</span>
                  <span className={styles.detailValue}>{user.employee?.department?.name || 'N/A'}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Status:</span>
                  <span className={`${styles.detailValue} ${styles.status}`}>
                    {user.isActive ? '🟢' : '🔴'} {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Created:</span>
                  <span className={styles.detailValue}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Delete Button */}
                <div className={styles.dangerZone}>
                  <h4>Danger Zone</h4>
                  {!showDeleteConfirm ? (
                    <button
                      type="button"
                      className={styles.deleteButton}
                      onClick={() => setShowDeleteConfirm(true)}
                      disabled={isLoading}
                    >
                      🗑️ Delete User
                    </button>
                  ) : (
                    <div className={styles.confirmDelete}>
                      <p>Are you sure? This action cannot be undone.</p>
                      <div className={styles.confirmButtons}>
                        <button
                          className={styles.deleteButton}
                          onClick={handleDeleteUser}
                          disabled={isLoading}
                        >
                          {isLoading ? 'Deleting...' : 'Confirm Delete'}
                        </button>
                        <button
                          className={styles.secondaryButton}
                          onClick={() => setShowDeleteConfirm(false)}
                          disabled={isLoading}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </Layout>
  );
};
