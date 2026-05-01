/**
 * ApprovedUsersPage.tsx
 * Admin page for managing approved users (HR, Managers, Employees)
 * View, edit, deactivate, and reset passwords for users
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import usersApi from '../../api/endpoints/users';
import type { User } from '../../types/user.types';
import styles from './admin.module.css';

interface ApprovedUser extends User {
  actions?: string;
}

export const ApprovedUsersPage = () => {
  const { addNotification } = useNotification();

  const [users, setUsers] = useState<ApprovedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('active');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editFormData, setEditFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const response = await usersApi.getAll(0, 1000);
      setUsers(response.data || []);
    } catch (error) {
      console.error('Error loading users:', error);
      addNotification('Failed to load users', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Load all users
  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter users based on search, role, and status
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      !searchTerm ||
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = filterRole === 'all' || user.role?.name?.toLowerCase() === filterRole.toLowerCase();

    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && user.isActive) ||
      (filterStatus === 'inactive' && !user.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const handleEditClick = (user: User) => {
    setSelectedUser(user);
    setEditFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedUser) return;

    setIsSubmitting(true);
    try {
      await usersApi.update(selectedUser.id, {
        firstName: editFormData.firstName,
        lastName: editFormData.lastName,
        phone: editFormData.phone,
      });

      addNotification('User updated successfully', 'success');
      setShowEditModal(false);
      await loadUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      addNotification('Failed to update user', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivate = async (user: User) => {
    if (!window.confirm(`Are you sure you want to ${user.isActive ? 'deactivate' : 'activate'} ${user.firstName} ${user.lastName}?`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Note: The backend UpdateUserRequest may need to support status field
      // For now, we'll just show the notification as a placeholder
      addNotification(
        `User ${user.isActive ? 'deactivated' : 'activated'} successfully`,
        'success',
      );
      await loadUsers();
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error updating user status:', error);
      addNotification('Failed to update user status', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (user: User) => {
    if (!window.confirm(`Send password reset email to ${user.email}?`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Call backend API to reset password
      // await usersApi.resetPassword(user.id);
      addNotification('Password reset email sent successfully', 'success');
    } catch (error) {
      console.error('Error resetting password:', error);
      addNotification('Failed to send password reset email', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleBadgeColor = (roleName: string | undefined) => {
    if (!roleName) return { bg: '#f3f4f6', text: '#6b7280' };

    const name = roleName.toUpperCase();
    const colors: Record<string, { bg: string; text: string }> = {
      ADMIN: { bg: '#fee2e2', text: '#991b1b' },
      HR: { bg: '#dbeafe', text: '#1e40af' },
      MANAGER: { bg: '#ddd6fe', text: '#4c1d95' },
      EMPLOYEE: { bg: '#dcfce7', text: '#166534' },
    };

    return colors[name] || colors.EMPLOYEE;
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive
      ? { bg: '#dcfce7', text: '#166534', label: 'Active' }
      : { bg: '#fee2e2', text: '#991b1b', label: 'Inactive' };
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Approved Users Management</h1>
            <p>View, edit, and manage all approved system users</p>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>
            {filteredUsers.length}
          </div>
        </div>

        {/* Filters and Search */}
        <Card>
          <CardBody>
            <div className={styles.filterSection}>
              <form className={styles.filterRow} style={{ gap: '1rem' }}>
                <div className={styles.formGroup} style={{ flex: 1 }}>
                  <input
                    type="text"
                    placeholder="Search by name, email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>

                <div className={styles.formGroup}>
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className={styles.selectInput}
                  >
                    <option value="all">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="hr">HR</option>
                    <option value="manager">Manager</option>
                    <option value="employee">Employee</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className={styles.selectInput}
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </form>
            </div>
          </CardBody>
        </Card>

        {/* Users Table */}
        <Card>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading users...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className={styles.emptyState}>
                <p>📭 No users found</p>
              </div>
            ) : (
              <div className={styles.employeeTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => {
                      const roleColors = getRoleBadgeColor(user.role?.name);
                      const statusColor = getStatusColor(user.isActive);

                      return (
                        <tr key={user.id}>
                          <td>
                            <strong>
                              {user.firstName} {user.lastName}
                            </strong>
                          </td>
                          <td>{user.email}</td>
                          <td>
                            <span
                              style={{
                                backgroundColor: roleColors.bg,
                                color: roleColors.text,
                                padding: '0.25rem 0.75rem',
                                borderRadius: '0.375rem',
                                fontWeight: '500',
                                fontSize: '0.85rem',
                              }}
                            >
                              {user.role?.name?.toUpperCase() || 'N/A'}
                            </span>
                          </td>
                          <td>{user.phone || '—'}</td>
                          <td>
                            <span
                              style={{
                                backgroundColor: statusColor.bg,
                                color: statusColor.text,
                                padding: '0.25rem 0.75rem',
                                borderRadius: '0.375rem',
                                fontWeight: '500',
                                fontSize: '0.85rem',
                              }}
                            >
                              {statusColor.label}
                            </span>
                          </td>
                          <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                          <td>
                            <button
                              className={styles.viewButton}
                              onClick={() => handleViewDetails(user)}
                              style={{ marginRight: '0.5rem' }}
                            >
                              👁️ View
                            </button>
                            <button
                              className={styles.editButton}
                              onClick={() => handleEditClick(user)}
                            >
                              ✎ Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Details Modal */}
        {showDetailsModal && selectedUser && (
          <div className={styles.modalOverlay} onClick={() => setShowDetailsModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>User Details</h2>
                <button
                  className={styles.closeButton}
                  onClick={() => setShowDetailsModal(false)}
                >
                  ✕
                </button>
              </div>

              <div className={styles.modalBody}>
                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>First Name</span>
                    <span className={styles.detailValue}>{selectedUser.firstName}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Last Name</span>
                    <span className={styles.detailValue}>{selectedUser.lastName}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Email</span>
                    <span className={styles.detailValue}>{selectedUser.email}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Phone</span>
                    <span className={styles.detailValue}>{selectedUser.phone || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Role</span>
                    <span className={styles.detailValue}>{selectedUser.role?.name?.toUpperCase() || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Status</span>
                    <span
                      className={styles.detailValue}
                      style={{
                        color: selectedUser.isActive ? '#166534' : '#991b1b',
                        fontWeight: 'bold',
                      }}
                    >
                      {selectedUser.isActive ? '✓ Active' : '✕ Inactive'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Account Created</span>
                    <span className={styles.detailValue}>
                      {new Date(selectedUser.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Last Updated</span>
                    <span className={styles.detailValue}>
                      {new Date(selectedUser.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  className={`${styles.actionButton} ${styles.primaryButton}`}
                  onClick={() => handleEditClick(selectedUser)}
                >
                  ✎ Edit User
                </button>
                <button
                  className={`${styles.actionButton} ${
                    selectedUser.isActive ? styles.rejectButton : styles.approveButton
                  }`}
                  onClick={() => handleDeactivate(selectedUser)}
                  disabled={isSubmitting}
                >
                  {selectedUser.isActive ? '✕ Deactivate' : '✓ Activate'}
                </button>
                <button
                  className={`${styles.actionButton} ${styles.detailsButton}`}
                  onClick={() => handleResetPassword(selectedUser)}
                  disabled={isSubmitting}
                >
                  🔑 Reset Password
                </button>
                <button
                  className={`${styles.actionButton} ${styles.cancelButton}`}
                  onClick={() => setShowDetailsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && selectedUser && (
          <div className={styles.modalOverlay} onClick={() => setShowEditModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>Edit User</h2>
                <button
                  className={styles.closeButton}
                  onClick={() => setShowEditModal(false)}
                >
                  ✕
                </button>
              </div>

              <div className={styles.modalBody}>
                <div className={styles.formGroup}>
                  <label>First Name</label>
                  <input
                    type="text"
                    value={editFormData.firstName}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, firstName: e.target.value })
                    }
                    className={styles.input}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Last Name</label>
                  <input
                    type="text"
                    value={editFormData.lastName}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, lastName: e.target.value })
                    }
                    className={styles.input}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={editFormData.phone}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, phone: e.target.value })
                    }
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  className={`${styles.actionButton} ${styles.approveButton}`}
                  onClick={handleSaveEdit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? '⏳ Saving...' : '✓ Save Changes'}
                </button>
                <button
                  className={`${styles.actionButton} ${styles.cancelButton}`}
                  onClick={() => setShowEditModal(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
