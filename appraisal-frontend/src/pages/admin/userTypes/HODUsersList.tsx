/**
 * HODUsersList Component
 * Displays all HOD users with their assigned departments
 * Shows multiple departments per HOD
 */

import { useState, useMemo } from 'react';
import { Card, CardHeader, CardBody } from '../../../components/ui/Card';
import type { User } from '../../../types/user.types';
import type { Department } from '../../../types/department.types';
import styles from '../admin.module.css';

interface HODUsersListProps {
  users: User[];
  departments: Department[];
  isLoading: boolean;
  onEdit: (user: User) => void;
  onDelete: (userId: string, name: string) => void;
}

export const HODUsersList = ({
  users,
  departments,
  isLoading,
  onEdit,
  onDelete,
}: HODUsersListProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedHodId, setExpandedHodId] = useState<string | null>(null);

  const filteredUsers = users.filter(
    (user) =>
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Create a map of HOD to their departments
  const hodDepartmentsMap = useMemo(() => {
    const map = new Map<string, Department[]>();
    departments.forEach((dept) => {
      dept.hods?.forEach((hod) => {
        const existing = map.get(hod.id) || [];
        map.set(hod.id, [...existing, dept]);
      });
    });
    return map;
  }, [departments]);

  return (
    <>
      {/* Search Bar */}
      <Card style={{ marginBottom: '1.5rem' }}>
        <CardBody>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search HODs by name or email..."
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
          <h3>HOD Users ({filteredUsers.length})</h3>
        </CardHeader>
        <CardBody>
          {isLoading ? (
            <p>Loading HOD users...</p>
          ) : filteredUsers.length === 0 ? (
            <p style={{ color: '#6b7280' }}>No HOD users found</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredUsers.map((user) => {
                const userDepartments = hodDepartmentsMap.get(user.id) || [];
                const isExpanded = expandedHodId === user.id;

                return (
                  <div
                    key={user.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                    }}
                  >
                    {/* HOD Header */}
                    <div
                      style={{
                        padding: '1rem',
                        backgroundColor: isExpanded ? '#eff6ff' : '#f9fafb',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                      onClick={() =>
                        setExpandedHodId(isExpanded ? null : user.id)
                      }
                    >
                      <div style={{ flex: 1 }}>
                        <div className={styles.fontWeight500}>
                          {user.firstName} {user.lastName}
                        </div>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          {user.email}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                        }}
                      >
                        <span
                          className={styles.badge}
                          style={{
                            backgroundColor: user.isActive ? '#dcfce7' : '#fee2e2',
                            color: user.isActive ? '#166534' : '#991b1b',
                          }}
                        >
                          {user.isActive ? '✓ Active' : '✗ Inactive'}
                        </span>
                        <span
                          style={{
                            backgroundColor: '#e0e7ff',
                            color: '#3730a3',
                            padding: '0.25rem 0.75rem',
                            borderRadius: '0.25rem',
                            fontSize: '0.875rem',
                            fontWeight: '600',
                          }}
                        >
                          {userDepartments.length} Depts
                        </span>
                        <span
                          style={{
                            fontSize: '1.25rem',
                            transition: 'transform 0.2s',
                            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)',
                          }}
                        >
                          ▼
                        </span>
                      </div>
                    </div>

                    {/* Expandable Departments Section */}
                    {isExpanded && (
                      <div
                        style={{
                          borderTop: '1px solid #e5e7eb',
                          padding: '0',
                        }}
                      >
                        {/* Departments */}
                        <div style={{ padding: '1rem', backgroundColor: '#f9fafb' }}>
                          {userDepartments.length > 0 ? (
                            <div>
                              <h5 style={{ margin: '0 0 1rem 0', color: '#374151' }}>
                                📚 Assigned Departments:
                              </h5>
                              <div
                                style={{
                                  display: 'grid',
                                  gridTemplateColumns:
                                    'repeat(auto-fill, minmax(300px, 1fr))',
                                  gap: '0.75rem',
                                }}
                              >
                                {userDepartments.map((dept) => (
                                  <div
                                    key={dept.id}
                                    style={{
                                      padding: '0.75rem',
                                      backgroundColor: 'white',
                                      border: '1px solid #d1d5db',
                                      borderRadius: '0.375rem',
                                    }}
                                  >
                                    <div className={styles.fontWeight500}>
                                      {dept.name}
                                    </div>
                                    <div
                                      style={{
                                        fontSize: '0.75rem',
                                        color: '#6b7280',
                                        marginTop: '0.25rem',
                                      }}
                                    >
                                      Code: {dept.code}
                                    </div>
                                    {dept.faculty && (
                                      <div
                                        style={{
                                          fontSize: '0.75rem',
                                          color: '#6b7280',
                                        }}
                                      >
                                        Faculty: {dept.faculty.name}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <p style={{ color: '#6b7280', margin: 0 }}>
                              ℹ️ No departments assigned to this HOD
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div
                          style={{
                            padding: '1rem',
                            borderTop: '1px solid #e5e7eb',
                            display: 'flex',
                            gap: '0.5rem',
                            justifyContent: 'flex-end',
                          }}
                        >
                          <button
                            className={styles.btnSmallSecondary}
                            onClick={() => onEdit(user)}
                            disabled={isLoading}
                          >
                            Edit
                          </button>
                          <button
                            className={styles.btnSmallDanger}
                            onClick={() =>
                              onDelete(
                                user.id,
                                `${user.firstName} ${user.lastName}`,
                              )
                            }
                            disabled={isLoading}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  );
};
