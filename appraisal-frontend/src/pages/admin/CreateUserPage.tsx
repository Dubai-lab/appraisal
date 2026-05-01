/**
 * CreateUserPage v2 - Refactored with Separation of Concerns
 * Admin page for managing all 6 user types with slide navigation
 * - Separate components for each user type
 * - Slide navigation to switch between user types
 * - For HOD: Shows all departments assigned to each HOD
 * - For Employees: Shows department and manager assignment
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { SlideNav, type SlideNavOption } from '../../components/ui/SlideNav';
import { useAdmin } from '../../hooks/useAdmin';
import { useForm } from '../../hooks/useForm';
import { useNotification } from '../../hooks/useNotification';
import { useAdmin as useAdminHook } from '../../hooks/useAdmin';
import usersApi from '../../api/endpoints/users';
import { HRUsersList } from './userTypes/HRUsersList';
import { ViceChancellorUsersList } from './userTypes/ViceChancellorUsersList';
import { ManagerUsersList } from './userTypes/ManagerUsersList';
import { DeanUsersList } from './userTypes/DeanUsersList';
import { HODUsersList } from './userTypes/HODUsersList';
import { EmployeeUsersList } from './userTypes/EmployeeUsersList';
import styles from './admin.module.css';
import type { User } from '../../types/user.types';
import type { Department } from '../../types/department.types';

interface CreateUserFormData {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

type UserType = 'hr' | 'vice-chancellor' | 'manager' | 'dean' | 'hod' | 'employee';

export const CreateUserPage = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  // State management
  const [activeUserType, setActiveUserType] = useState<UserType>('hr');
  const [hrUsers, setHrUsers] = useState<User[]>([]);
  const [viceChancellorUsers, setViceChancellorUsers] = useState<User[]>([]);
  const [managerUsers, setManagerUsers] = useState<User[]>([]);
  const [deanUsers, setDeanUsers] = useState<User[]>([]);
  const [hodUsers, setHodUsers] = useState<User[]>([]);
  const [employeeUsers, setEmployeeUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isLoadingDepartments, setIsLoadingDepartments] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Hooks
  const { createHR, createViceChancellor, createManager, createDean, createHod, isLoading: isCreating } =
    useAdmin();
  const { getDepartments } = useAdminHook();

  const { values, errors, setValues, resetForm } = useForm<CreateUserFormData>({
    initialValues: {
      email: '',
      firstName: '',
      lastName: '',
      phone: '',
    },
    validate: (values) => {
      const newErrors: Record<string, string> = {};

      if (!values.email) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        newErrors.email = 'Invalid email format';
      }

      if (!values.firstName.trim()) {
        newErrors.firstName = 'First name is required';
      }
      if (!values.lastName.trim()) {
        newErrors.lastName = 'Last name is required';
      }

      return newErrors;
    },
  });

  // Load all users and departments on mount
  useEffect(() => {
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAllData = async () => {
    setIsLoadingUsers(true);
    setIsLoadingDepartments(true);

    try {
      // Load users by role
      const [hrRes, viceChanRes, managerRes, deanRes, hodRes, empRes] = await Promise.all([
        usersApi.getAll(0, 1000, { role: 'hr' }),
        usersApi.getAll(0, 1000, { role: 'vice-chancellor' }),
        usersApi.getAll(0, 1000, { role: 'manager' }),
        usersApi.getAll(0, 1000, { role: 'dean' }),
        usersApi.getAll(0, 1000, { role: 'hod' }),
        usersApi.getAll(0, 1000, { role: 'employee' }),
      ]);

      setHrUsers(hrRes.data || []);
      setViceChancellorUsers(viceChanRes.data || []);
      setManagerUsers(managerRes.data || []);
      setDeanUsers(deanRes.data || []);
      setHodUsers(hodRes.data || []);
      setEmployeeUsers(empRes.data || []);
    } catch (error) {
      console.error('Failed to load users:', error);
      addNotification('Failed to load users', 'error');
    } finally {
      setIsLoadingUsers(false);
    }

    // Load departments for HOD view
    try {
      const deptData = await getDepartments();
      setDepartments(deptData || []);
    } catch (error) {
      console.error('Failed to load departments:', error);
      addNotification('Failed to load departments', 'error');
    } finally {
      setIsLoadingDepartments(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const payload = {
        email: values.email,
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
      };

      if (activeUserType === 'hr') {
        await createHR(payload);
      } else if (activeUserType === 'vice-chancellor') {
        await createViceChancellor(payload);
      } else if (activeUserType === 'manager') {
        await createManager(payload);
      } else if (activeUserType === 'dean') {
        await createDean(payload);
      } else if (activeUserType === 'hod') {
        await createHod(payload);
      }

      setSuccessMessage(
        `${activeUserType.toUpperCase()} account created successfully! Default password has been sent to their email.`,
      );

      resetForm();
      setShowCreateForm(false);

      // Reload data
      setTimeout(() => {
        loadAllData();
      }, 1000);
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  const handleEditClick = async (user: User) => {
    const newFirstName = prompt('Enter new first name:', user.firstName);
    if (newFirstName === null) return; // User cancelled

    const newLastName = prompt('Enter new last name:', user.lastName);
    if (newLastName === null) return; // User cancelled

    const newPhone = prompt('Enter new phone (leave blank for no change):', user.phone || '');
    if (newPhone === null) return; // User cancelled

    try {
      await usersApi.update(user.id, {
        firstName: newFirstName,
        lastName: newLastName,
        phone: newPhone || undefined,
      });

      addNotification('User updated successfully', 'success');
      loadAllData();
    } catch (error) {
      console.error('Error updating user:', error);
      addNotification('Failed to update user', 'error');
    }
  };

  const handleDeleteClick = async (userId: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete user "${name}"?`)) {
      return;
    }

    try {
      await usersApi.delete(userId);
      addNotification('User deleted successfully', 'success');
      loadAllData();
    } catch (error) {
      console.error('Error deleting user:', error);
      addNotification('Failed to delete user', 'error');
    }
  };

  // Slide navigation options
  const navOptions: SlideNavOption[] = [
    {
      id: 'vice-chancellor',
      label: 'Vice Chancellors',
      icon: '👑',
      description: 'System monitors & overseers',
    },
    {
      id: 'hr',
      label: 'HR Users',
      icon: '👤',
      description: 'HR personnel managing cycles',
    },
    {
      id: 'dean',
      label: 'Deans',
      icon: '🎓',
      description: 'Faculty deans',
    },
    {
      id: 'hod',
      label: 'HODs',
      icon: '📚',
      description: 'Department heads',
    },
  ];

  const pageTitle = `Manage ${activeUserType.toUpperCase()} Users`;

  const isLoading = isCreating || isLoadingUsers || isLoadingDepartments;

  return (
    <Layout pageTitle={pageTitle} pageDescription="Create and manage users by role">
      <div className={styles.pageContainer}>
        <div className={styles.pageHeader}>
          <div>
            <h1>User Management</h1>
            <p>Create and manage users across all roles</p>
          </div>
          <button
            className={styles.btnSecondary}
            onClick={() => navigate('/admin')}
          >
            ← Back to Admin
          </button>
        </div>

        {/* Slide Navigation */}
        <SlideNav
          options={navOptions}
          activeId={activeUserType}
          onSelect={(id) => setActiveUserType(id as UserType)}
          variant="vertical"
        />

        {/* Create New User Section */}
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardHeader>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3>Create New {activeUserType.toUpperCase()} User</h3>
              <button
                className={styles.btnPrimary}
                onClick={() => setShowCreateForm(!showCreateForm)}
                disabled={isLoading}
              >
                {showCreateForm ? '✕ Cancel' : '+ Create New User'}
              </button>
            </div>
          </CardHeader>

          {showCreateForm && (
            <CardBody>
              {successMessage && (
                <div className={styles.successMessage}>✓ {successMessage}</div>
              )}

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label htmlFor="firstName" className={styles.label}>
                      First Name <span className={styles.required}>*</span>
                    </label>
                    <input
                      id="firstName"
                      type="text"
                      value={values.firstName}
                      onChange={(e) =>
                        setValues({ ...values, firstName: e.target.value })
                      }
                      placeholder="Enter first name"
                      className={`${styles.input} ${
                        errors.firstName ? styles.inputError : ''
                      }`}
                      disabled={isLoading}
                    />
                    {errors.firstName && (
                      <span className={styles.errorText}>{errors.firstName}</span>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="lastName" className={styles.label}>
                      Last Name <span className={styles.required}>*</span>
                    </label>
                    <input
                      id="lastName"
                      type="text"
                      value={values.lastName}
                      onChange={(e) =>
                        setValues({ ...values, lastName: e.target.value })
                      }
                      placeholder="Enter last name"
                      className={`${styles.input} ${
                        errors.lastName ? styles.inputError : ''
                      }`}
                      disabled={isLoading}
                    />
                    {errors.lastName && (
                      <span className={styles.errorText}>{errors.lastName}</span>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email" className={styles.label}>
                      Email Address <span className={styles.required}>*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={values.email}
                      onChange={(e) =>
                        setValues({ ...values, email: e.target.value })
                      }
                      placeholder="Enter email address"
                      className={`${styles.input} ${
                        errors.email ? styles.inputError : ''
                      }`}
                      disabled={isLoading}
                    />
                    {errors.email && (
                      <span className={styles.errorText}>{errors.email}</span>
                    )}
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="phone" className={styles.label}>
                      Phone Number{' '}
                      <span className={styles.optional}>(Optional)</span>
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      value={values.phone || ''}
                      onChange={(e) =>
                        setValues({ ...values, phone: e.target.value })
                      }
                      placeholder="Enter phone number"
                      className={styles.input}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className={styles.formActions}>
                  <button
                    type="submit"
                    className={styles.btnPrimary}
                    disabled={isLoading || Object.keys(errors).length > 0}
                  >
                    {isLoading ? '⏳ Creating...' : '✓ Create User'}
                  </button>
                  <button
                    type="button"
                    className={styles.btnSecondary}
                    onClick={() => {
                      setShowCreateForm(false);
                      resetForm();
                      setSuccessMessage('');
                    }}
                    disabled={isLoading}
                  >
                    Close
                  </button>
                </div>
              </form>
            </CardBody>
          )}
        </Card>

        {/* User Lists by Type */}
        {activeUserType === 'vice-chancellor' && (
          <ViceChancellorUsersList
            users={viceChancellorUsers}
            isLoading={isLoadingUsers}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )}

        {activeUserType === 'hr' && (
          <HRUsersList
            users={hrUsers}
            isLoading={isLoadingUsers}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )}

        {activeUserType === 'manager' && (
          <ManagerUsersList
            users={managerUsers}
            isLoading={isLoadingUsers}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )}

        {activeUserType === 'dean' && (
          <DeanUsersList
            users={deanUsers}
            isLoading={isLoadingUsers}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )}

        {activeUserType === 'hod' && (
          <HODUsersList
            users={hodUsers}
            departments={departments}
            isLoading={isLoadingUsers || isLoadingDepartments}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )}

        {activeUserType === 'employee' && (
          <EmployeeUsersList
            users={employeeUsers}
            isLoading={isLoadingUsers}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
          />
        )}
      </div>
    </Layout>
  );
};

export default CreateUserPage;