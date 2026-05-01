/**
 * DeanUsersList Component
 * Displays all Dean users with their assigned faculties
 */

import { useState } from 'react';
import { Card, CardHeader, CardBody } from '../../../components/ui/Card';
import type { User } from '../../../types/user.types';
import styles from '../admin.module.css';

interface DeanUsersListProps {
  users: User[];
  isLoading: boolean;
  onEdit: (user: User) => void;
  onDelete: (userId: string, name: string) => void;
}

export const DeanUsersList = ({ users, isLoading, onEdit, onDelete }: DeanUsersListProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter(
    (user) =>
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <>
      {/* Search Bar */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <CardBody>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search deans by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </CardBody>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <h3>Dean Users ({filteredUsers.length})</h3>
        </CardHeader>
        <CardBody>
          {isLoading ? (
            <p>Loading dean users...</p>
          ) : filteredUsers.length === 0 ? (
            <p style={{ color: '#6b7280' }}>No dean users found</p>
          ) : (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className={styles.fontWeight500}>
                        {user.firstName} {user.lastName}
                      </td>
                      <td>{user.email}</td>
                      <td>{user.phone || '-'}</td>
                      <td>
                        <span
                          className={styles.badge}
                          style={{
                            backgroundColor: user.isActive ? '#dcfce7' : '#fee2e2',
                            color: user.isActive ? '#166534' : '#991b1b',
                          }}
                        >
                          {user.isActive ? '✓ Active' : '✗ Inactive'}
                        </span>
                      </td>
                      <td className={styles.textSmall}>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className={styles.actionButtons}>
                          <button
                            className={styles.btnSmallSecondary}
                            onClick={() => onEdit(user)}
                            disabled={isLoading}
                          >
                            Edit
                          </button>
                          <button
                            className={styles.btnSmallDanger}
                            onClick={() => onDelete(user.id, `${user.firstName} ${user.lastName}`)}
                            disabled={isLoading}
                          >
                            Delete
                          </button>
                        </div>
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
  );
};
