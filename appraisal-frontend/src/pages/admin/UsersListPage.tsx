/**
 * UsersListPage.tsx
 * Admin page for managing all system users with full CRUD operations
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../../hooks/useAdmin';
import { useNotification } from '../../hooks/useNotification';
import usersApi from '../../api/endpoints/users';
import departmentsApi from '../../api/endpoints/departments';
import type { Employee } from '../../types/employee.types';
import type { User } from '../../types/user.types';
import type { Department } from '../../types/department.types';
import styles from './admin.module.css';

type UserRole = 'all' | 'hr' | 'manager' | 'dean' | 'hod' | 'employee';

interface UserWithStatus extends User {
  status?: 'active' | 'inactive';
  department?: { id: string; name: string };
}

export const UsersListPage = () => {
  const navigate = useNavigate();
  const { getPendingEmployees } = useAdmin();
  const { addNotification } = useNotification();

  const [activeTab, setActiveTab] = useState<'all-users' | 'pending' | 'approved'>('all-users');
  const [allUsers, setAllUsers] = useState<UserWithStatus[]>([]);
  const [pendingEmployees, setPendingEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('all');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'all-users') {
        const response = await usersApi.getAll(0, 1000);
        let users: UserWithStatus[] = response.data || [];

        // For DEAN and HOD users, fetch their department/faculty information
        users = await Promise.all(
          users.map(async (user: UserWithStatus) => {
            if (user.role?.name?.toUpperCase() === 'HOD') {
              try {
                // For HOD: find the department where this user is HOD
                const allDepartments = await departmentsApi.list();
                const department = allDepartments.find(
                  (dept: Department) => dept.hods?.some((h) => h.id === user.id)
                );
                if (department) {
                  return {
                    ...user,
                    department: {
                      id: department.id,
                      name: department.name,
                    },
                  };
                }
              } catch (error) {
                console.error(`Failed to load department for HOD ${user.id}:`, error);
              }
            }
            return user;
          })
        );

        setAllUsers(users);
      } else if (activeTab === 'pending') {
        const employees = await getPendingEmployees();
        setPendingEmployees(employees);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      addNotification('Failed to load data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!window.confirm(`Are you sure you want to delete ${userName}?`)) return;
    
    try {
      await usersApi.delete(userId);
      setAllUsers(allUsers.filter(u => u.id !== userId));
      addNotification('User deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting user:', error);
      addNotification('Failed to delete user', 'error');
    }
  };

  const getRoleColor = (role?: string): string => {
    switch (role?.toUpperCase()) {
      case 'ADMIN': return '#EF4444';
      case 'DEAN': return '#F59E0B';
      case 'HOD': return '#8B5CF6';
      case 'HR': return '#3B82F6';
      case 'MANAGER': return '#10B981';
      case 'EMPLOYEE': return '#06B6D4';
      default: return '#6B7280';
    }
  };

  const filteredUsers = allUsers.filter(user => {
    const matchesSearch = 
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = selectedRole === 'all' || user.role?.name?.toLowerCase() === selectedRole;
    
    return matchesSearch && matchesRole;
  });

  return (
    <Layout pageTitle="User Management" pageDescription="Manage system users and approvals">
      <div className={styles.pageContainer}>
        {/* Header with Actions */}
        <div className={styles.pageHeader}>
          <div>
            <h1>User Management</h1>
            <p>Create, view, and manage all system users</p>
          </div>
          <div className={styles.headerActions}>
            <button
              className={styles.primaryButton}
              onClick={() => navigate('/admin/users/create-hr')}
              title="Create a new user"
            >
              ➕ Create User
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'all-users' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('all-users')}
          >
            👥 All Users ({allUsers.length})
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'pending' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('pending')}
          >
            ⏳ Pending Approvals ({pendingEmployees.length})
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'approved' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('approved')}
          >
            ✓ Approved Users
          </button>
        </div>

        {/* All Users Tab */}
        {activeTab === 'all-users' && (
          <>
            {/* Filter & Search */}
            <Card variant="elevated" style={{ marginBottom: '1.5rem' }}>
              <CardBody>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'end' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.9rem' }}>
                      Search Users
                    </label>
                    <input
                      type="text"
                      placeholder="Search by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '0.95rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', fontSize: '0.9rem' }}>
                      Filter by Role
                    </label>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '0.375rem',
                        fontSize: '0.95rem',
                        boxSizing: 'border-box',
                      }}
                    >
                      <option value="all">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="dean">DEAN</option>
                      <option value="hod">HOD</option>
                      <option value="hr">HR</option>
                      <option value="manager">Manager</option>
                      <option value="employee">Employee</option>
                    </select>
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Users Table */}
            <Card variant="elevated">
              <CardHeader>
                <h3>Showing {filteredUsers.length} user(s)</h3>
              </CardHeader>
              <CardBody>
                {isLoading ? (
                  <div className={styles.loadingState}>
                    <p>Loading users...</p>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p>📋 No users found</p>
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Name</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Email</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Role</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Department</th>
                          <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Status</th>
                          <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((user) => (
                          <tr key={user.id} style={{ borderBottom: '1px solid #e5e7eb' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                            <td style={{ padding: '1rem' }}>
                              <div style={{ fontWeight: '600', color: '#111827' }}>
                                {user.firstName} {user.lastName}
                              </div>
                            </td>
                            <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.95rem' }}>
                              {user.email}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '0.25rem 0.75rem',
                                  backgroundColor: getRoleColor(user.role?.name),
                                  color: 'white',
                                  borderRadius: '9999px',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                }}
                              >
                                {user.role?.name?.toUpperCase() || 'N/A'}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.95rem' }}>
                              {['DEAN', 'HOD'].includes(user.role?.name?.toUpperCase() || '')
                                ? user.department?.name || 'N/A'
                                : 'N/A'}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  padding: '0.25rem 0.75rem',
                                  backgroundColor: user.isActive ? '#dcfce7' : '#fee2e2',
                                  color: user.isActive ? '#166534' : '#991b1b',
                                  borderRadius: '0.375rem',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                }}
                              >
                                {user.isActive ? '✓ Active' : '✗ Inactive'}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <button
                                onClick={() => navigate(`/admin/users/${user.id}/edit`)}
                                style={{
                                  padding: '0.5rem 1rem',
                                  marginRight: '0.5rem',
                                  backgroundColor: '#3b82f6',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '0.375rem',
                                  cursor: 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                }}
                                title="Edit user"
                              >
                                ✎ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user.id, `${user.firstName} ${user.lastName}`)}
                                style={{
                                  padding: '0.5rem 1rem',
                                  backgroundColor: '#ef4444',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '0.375rem',
                                  cursor: 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '600',
                                }}
                                title="Delete user"
                              >
                                🗑️ Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardBody>
            </Card>
          </>
        )}

        {/* Pending Employees Tab */}
        {activeTab === 'pending' && (
          <Card variant="elevated">
            <CardHeader>
              <h3>Pending Employee Approvals ({pendingEmployees.length})</h3>
            </CardHeader>
            <CardBody>
              {isLoading ? (
                <div className={styles.loadingState}>
                  <p>Loading pending employees...</p>
                </div>
              ) : pendingEmployees.length === 0 ? (
                <div className={styles.emptyState}>
                  <p>✨ No pending employee approvals</p>
                </div>
              ) : (
                <div className={styles.employeeList}>
                  {pendingEmployees.map((employee) => (
                    <div key={employee.id} className={styles.employeeItem}>
                      <div className={styles.employeeInfo}>
                        <div className={styles.employeeName}>
                          {employee.firstName} {employee.lastName}
                        </div>
                        <div className={styles.employeeEmail}>{employee.email}</div>
                        <div className={styles.employeeDetails}>
                          <span>{employee.employeeCode}</span>
                          <span>•</span>
                          <span>{employee.department?.name || 'N/A'}</span>
                          <span>•</span>
                          <span>Applied: {new Date(employee.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className={styles.employeeActions}>
                        <button
                          className={`${styles.actionButton} ${styles.primaryButton}`}
                          onClick={() =>
                            navigate('/admin/pending-approvals', {
                              state: { selectedEmployeeId: employee.id },
                            })
                          }
                        >
                          👁️ Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        )}

        {/* Approved Users Tab */}
        {activeTab === 'approved' && (
          <Card variant="elevated">
            <CardHeader>
              <h3>Approved Users</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.emptyState}>
                <p>📋 Feature coming soon</p>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
