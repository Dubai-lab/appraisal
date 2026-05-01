/**
 * MonitoringPage.tsx
 * Comprehensive Vice Chancellor monitoring dashboard
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useEmployeesProgress } from '../../api/hooks/useMonitoringApi';
import styles from '../hr/hr.module.css';

interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  selfReviewStatus: 'submitted' | 'in-progress' | 'not-started';
  managerReviewStatus: 'completed' | 'pending';
  managerReviewRating?: number;
}

export const MonitoringPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: employees, isLoading, error } = useEmployeesProgress();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [sortBy, setSortBy] = useState('name');

  // Get unique departments first
  const allEmployees = (employees as Employee[]) || [];
  
  // Memoize departments extraction
  const departments: string[] = useMemo(() => 
    [...new Set(allEmployees.map((emp: Employee) => emp.department).filter(Boolean))].sort() as string[],
    [allEmployees]
  );

  // Filter and sort employees using useMemo to recalculate only when dependencies change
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
      result = result.filter((emp: Employee) => 
        emp.department && emp.department === filterDept
      );
    }

    // Apply sorting
    if (sortBy === 'name') {
      result.sort((a: Employee, b: Employee) =>
        `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
      );
    } else if (sortBy === 'dept') {
      result.sort((a: Employee, b: Employee) =>
        (a.department || '').localeCompare(b.department || '')
      );
    } else if (sortBy === 'selfReview') {
      result.sort((a: Employee, b: Employee) => {
        const aStatus = a.selfReviewStatus === 'submitted' ? 2 : a.selfReviewStatus === 'in-progress' ? 1 : 0;
        const bStatus = b.selfReviewStatus === 'submitted' ? 2 : b.selfReviewStatus === 'in-progress' ? 1 : 0;
        return bStatus - aStatus;
      });
    }

    return result;
  }, [allEmployees, searchTerm, filterDept, sortBy]);

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading monitoring data...</div>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return '#dcfce7';
      case 'in-progress':
        return '#fef08a';
      default:
        return '#fee2e2';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return '#166534';
      case 'in-progress':
        return '#854d0e';
      default:
        return '#991b1b';
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>System Monitoring Dashboard</h1>
            <p>Real-time tracking of all employee appraisals and reviews</p>
          </div>
        </div>

        {error && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '0.5rem',
            color: '#991b1b'
          }}>
            <strong>⚠️ Error:</strong> Unable to load monitoring data
          </div>
        )}

        {/* Filters and Controls */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Filters & Search</h2>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              {/* Search */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
                  Search Employee
                </label>
                <input
                  type="text"
                  placeholder="Name, email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                  }}
                />
              </div>

              {/* Department Filter */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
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

              {/* Sort */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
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
                  }}
                >
                  <option value="name">Name</option>
                  <option value="dept">Department</option>
                  <option value="selfReview">Self-Review Status</option>
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Employees Table */}
        <Card style={{ marginTop: '1.5rem' }}>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
              Employee Progress ({filteredEmployees.length}/{employees?.length || 0})
            </h2>
          </CardHeader>
          <CardBody>
            {filteredEmployees.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                No employees found matching your filters
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                      <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Employee</th>
                      <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Department</th>
                      <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Self-Review</th>
                      <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Manager Review</th>
                      <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Rating</th>
                      <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmployees.map((employee: Employee) => (
                      <tr key={employee.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '1rem' }}>
                          <div>
                            <div style={{ fontWeight: '500' }}>{employee.firstName} {employee.lastName}</div>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>{employee.email}</div>
                          </div>
                        </td>
                        <td style={{ padding: '1rem', color: '#6b7280' }}>{employee.department || '-'}</td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <span
                            style={{
                              backgroundColor: getStatusColor(employee.selfReviewStatus),
                              color: getStatusTextColor(employee.selfReviewStatus),
                              padding: '0.5rem 0.75rem',
                              borderRadius: '0.375rem',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                              display: 'inline-block',
                            }}
                          >
                            {employee.selfReviewStatus === 'submitted'
                              ? '✓ Submitted'
                              : employee.selfReviewStatus === 'in-progress'
                              ? '✎ Draft (In Progress)'
                              : '⭕ Not Started'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <span
                            style={{
                              backgroundColor: employee.managerReviewStatus === 'completed' ? '#dcfce7' : '#dbeafe',
                              color: employee.managerReviewStatus === 'completed' ? '#166534' : '#1e40af',
                              padding: '0.5rem 0.75rem',
                              borderRadius: '0.375rem',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                              display: 'inline-block',
                            }}
                          >
                            {employee.managerReviewStatus === 'completed' ? '✓ Completed' : '⏳ Pending'}
                          </span>
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          {employee.managerReviewRating ? (
                            <div style={{ fontWeight: '600', color: '#3b82f6' }}>
                              ⭐ {employee.managerReviewRating}/5
                            </div>
                          ) : (
                            <span style={{ color: '#9ca3af' }}>-</span>
                          )}
                        </td>
                        <td style={{ padding: '1rem', textAlign: 'center' }}>
                          <button
                            onClick={() => navigate(`/vicechancellor/employee-detail/${employee.id}`)}
                            style={{
                              padding: '0.5rem 1rem',
                              backgroundColor: '#3b82f6',
                              color: 'white',
                              border: 'none',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                            }}
                          >
                            View Details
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

        {/* Legend */}
        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
          <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>Legend</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div>
              <span style={{
                backgroundColor: '#dcfce7',
                color: '#166534',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                display: 'inline-block'
              }}>
                ✓ Submitted
              </span>
              <p style={{ marginTop: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>Employee submitted self-review for HOD review</p>
            </div>
            <div>
              <span style={{
                backgroundColor: '#fef08a',
                color: '#854d0e',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                display: 'inline-block'
              }}>
                ✎ Draft (In Progress)
              </span>
              <p style={{ marginTop: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>Employee saved self-review but hasn't submitted yet</p>
            </div>
            <div>
              <span style={{
                backgroundColor: '#fee2e2',
                color: '#991b1b',
                padding: '0.25rem 0.75rem',
                borderRadius: '0.375rem',
                fontSize: '0.875rem',
                display: 'inline-block'
              }}>
                ⭕ Not Started
              </span>
              <p style={{ marginTop: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>Employee has not begun self-review</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
