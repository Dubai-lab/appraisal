/**
 * ViceChancellorTeamPage.tsx
 * Shows all users across the system for Vice Chancellor monitoring
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useMyEmployees } from '../../api/hooks/useManagerApi';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../hr/hr.module.css';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string;
  department?: { name: string };
  approvalStatus?: string;
}

export const ViceChancellorTeamPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: employees, isLoading } = useMyEmployees();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [sortBy, setSortBy] = useState('name');

  const allEmployees = (employees as Employee[]) || [];

  // Extract unique departments
  const departments: string[] = useMemo(() =>
    [...new Set(allEmployees.map((emp: Employee) => emp.department?.name).filter(Boolean))].sort() as string[],
    [allEmployees]
  );

  // Filter and sort employees
  const filteredEmployees = useMemo(() => {
    let result = [...allEmployees];

    // Apply search filter
    if (searchTerm && searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      result = result.filter((emp: Employee) => {
        const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
        const email = emp.email.toLowerCase();
        return fullName.includes(searchLower) || email.includes(searchLower);
      });
    }

    // Apply department filter
    if (filterDept && filterDept.trim()) {
      result = result.filter((emp: Employee) => emp.department?.name === filterDept);
    }

    // Apply sorting
    if (sortBy === 'name') {
      result.sort((a: Employee, b: Employee) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      );
    } else if (sortBy === 'dept') {
      result.sort((a: Employee, b: Employee) =>
        (a.department?.name || '').localeCompare(b.department?.name || '')
      );
    } else if (sortBy === 'email') {
      result.sort((a: Employee, b: Employee) => a.email.localeCompare(b.email));
    }

    return result;
  }, [allEmployees, searchTerm, filterDept, sortBy]);

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>Loading system users...</div>
        </div>
      </Layout>
    );
  }

  if (!employees || employees.length === 0) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.pageHeader}>
            <div>
              <h1>System Users</h1>
              <p>Monitor all system users and their performance</p>
            </div>
          </div>
          <div className={styles.emptyState}>
            <p>No users found in the system</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>System Users</h1>
            <p>Monitor all users, their profiles, and system-wide reviews</p>
          </div>
          <button
            onClick={() => navigate(routeConfig.manager.reviews)}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            Review System Assessments
          </button>
        </div>

        {/* Filters and Search Card */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Search & Filter</h2>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {/* Search Box */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  🔍 Search
                </label>
                <input
                  type="text"
                  placeholder="Name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              {/* Department Filter */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  Department
                </label>
                <select
                  value={filterDept}
                  onChange={(e) => setFilterDept(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="">All Departments</option>
                  {departments.map((dept: string) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    fontSize: '0.95rem',
                    boxSizing: 'border-box',
                  }}
                >
                  <option value="name">Name</option>
                  <option value="dept">Department</option>
                  <option value="email">Email</option>
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
              Users ({filteredEmployees.length}/{employees?.length || 0})
            </h2>
          </CardHeader>
          <CardBody>
            {filteredEmployees.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                No users found matching your search criteria
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600', color: '#1f2937' }}>
                        Name
                      </th>
                      <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600', color: '#1f2937' }}>
                        Position
                      </th>
                      <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600', color: '#1f2937' }}>
                        Department
                      </th>
                      <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600', color: '#1f2937' }}>
                        Email
                      </th>
                      <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600', color: '#1f2937' }}>
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee: Employee) => (
                      <tr
                        key={employee.id}
                        style={{
                          borderBottom: '1px solid #e5e7eb',
                          transition: 'background-color 0.2s',
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor = '#f3f4f6')
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor = 'transparent')
                        }
                      >
                        <td style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: '500', color: '#1f2937' }}>
                            {employee.firstName} {employee.lastName}
                          </div>
                        </td>
                        <td style={{ padding: '1rem', color: '#6b7280' }}>
                          {employee.jobTitle || '-'}
                        </td>
                        <td style={{ padding: '1rem', color: '#6b7280' }}>
                          {employee.department?.name || '-'}
                        </td>
                        <td style={{ padding: '1rem', color: '#6b7280', fontSize: '0.9rem' }}>
                          {employee.email}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <button
                            onClick={() =>
                              navigate(
                                `${routeConfig.manager.employeeProfile}?employeeId=${employee.id}`
                              )
                            }
                            style={{
                              padding: '0.5rem 1rem',
                              backgroundColor: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              fontWeight: '500',
                              fontSize: '0.875rem',
                              transition: 'background-color 0.2s',
                            }}
                            onMouseEnter={(e) => {
                              (e.target as HTMLButtonElement).style.backgroundColor = '#2563eb';
                            }}
                            onMouseLeave={(e) => {
                              (e.target as HTMLButtonElement).style.backgroundColor = '#3b82f6';
                            }}
                          >
                            View Profile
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
      </div>
    </Layout>
  );
};
