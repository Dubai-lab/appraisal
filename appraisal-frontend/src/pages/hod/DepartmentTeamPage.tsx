/**
 * Department Team Page
 * Comprehensive view of all employees in HOD's department(s)
 * Displays team statistics, filtering, and recent additions
 */

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHodDepartments, useHodTeamMembers, useDepartmentEmployees } from '../../hooks/useHod';
import type { Employee } from '../../types/employee.types';
import type { Department } from '../../types/department.types';
import styles from './hod.module.css';

export const DepartmentTeamPage = () => {
  const navigate = useNavigate();
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(null);

  // Fetch data - Get ALL departments for HOD
  const { data: allHodDepartments } = useHodDepartments();
  
  // Get all team members from all departments
  const { data: allTeamMembers, isLoading: teamLoading } = useHodTeamMembers();
  
  // If filtering by specific department, fetch only those employees
  const { data: departmentSpecificEmployees } = useDepartmentEmployees(selectedDepartmentId || undefined);

  // Determine which employees to display
  const employees = useMemo(() => {
    if (selectedDepartmentId && Array.isArray(departmentSpecificEmployees)) {
      // Show employees from selected department only
      return departmentSpecificEmployees;
    }
    // Show all employees from all HOD departments
    return Array.isArray(allTeamMembers) ? allTeamMembers : [];
  }, [selectedDepartmentId, departmentSpecificEmployees, allTeamMembers]);

  // Get departments where HOD is responsible
  const hodDepartments = useMemo(() => {
    return Array.isArray(allHodDepartments) ? allHodDepartments : [];
  }, [allHodDepartments]);

  // Calculate statistics
  const stats = useMemo(() => {
    return {
      totalTeamMembers: employees.length,
      recentAddition: employees.length > 0 ? employees[0] : null, // Most recent first
      departmentCount: hodDepartments.length,
    };
  }, [employees, hodDepartments]);

  if (teamLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Department Team</h1>
          <Card>
            <CardBody>
              <p>Loading team members...</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1>My Department Team</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Manage and view all team members under your supervision
          </p>
        </div>

        {/* Summary Stats */}
        <div className={styles.metricsGrid} style={{ marginBottom: '2rem' }}>
          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{stats.totalTeamMembers}</div>
              <div className={styles.metricLabel}>Total Team Members</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{stats.departmentCount}</div>
              <div className={styles.metricLabel}>Department(s)</div>
            </CardBody>
          </Card>

          {stats.recentAddition && (
            <Card style={{ backgroundColor: '#f0fdf4', borderLeft: '4px solid #16a34a' }}>
              <CardBody>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0 0 0.5rem 0' }}>
                  Recent Addition
                </p>
                <p style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                  {stats.recentAddition.firstName} {stats.recentAddition.lastName}
                </p>
              </CardBody>
            </Card>
          )}
        </div>

        {/* Department Filter */}
        {hodDepartments.length > 1 && (
          <Card style={{ marginBottom: '2rem' }}>
            <CardHeader>
              <h3>Filter by Department</h3>
            </CardHeader>
            <CardBody>
              <select
                value={selectedDepartmentId || ''}
                onChange={(e) => setSelectedDepartmentId(e.target.value || null)}
                style={{
                  padding: '0.75rem',
                  borderRadius: '0.375rem',
                  border: '1px solid #d1d5db',
                  fontSize: '1rem',
                  fontWeight: '500',
                  color: '#1f2937',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  minWidth: '250px',
                }}
              >
                <option value="">All Departments</option>
                {hodDepartments.map((dept: Department) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </CardBody>
          </Card>
        )}

        {/* Team Members List */}
        <Card>
          <CardHeader>
            <h3>Team Members ({employees.length})</h3>
          </CardHeader>
          <CardBody>
            {employees && employees.length > 0 ? (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: '1.5rem',
              }}>
                {employees.map((employee: Employee, index: number) => (
                  <div
                    key={employee.id}
                    style={{
                      backgroundColor: index === 0 ? '#f0fdf4' : '#f9fafb',
                      border: index === 0 ? '2px solid #16a34a' : '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      padding: '1.5rem',
                      position: 'relative',
                    }}
                  >
                    {index === 0 && (
                      <div style={{
                        position: 'absolute',
                        top: '-12px',
                        right: '12px',
                        backgroundColor: '#16a34a',
                        color: 'white',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                      }}>
                        NEW
                      </div>
                    )}
                    
                    <h4 style={{ 
                      margin: '0 0 0.75rem 0', 
                      color: '#1f2937',
                      fontSize: '1.125rem',
                      fontWeight: '600',
                    }}>
                      {employee.firstName} {employee.lastName}
                    </h4>
                    
                    <div style={{
                      display: 'grid',
                      gap: '0.5rem',
                      fontSize: '0.875rem',
                    }}>
                      <div>
                        <p style={{ 
                          margin: '0.25rem 0', 
                          color: '#6b7280',
                        }}>
                          <strong>Email:</strong> {employee.email}
                        </p>
                      </div>
                      
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(employee as any)?.designation && (
                        <div>
                          <p style={{ 
                            margin: '0.25rem 0', 
                            color: '#6b7280',
                          }}>
                            <strong>Designation:</strong> {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {(employee as any).designation}
                          </p>
                        </div>
                      )}
                      
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(employee as any)?.department?.name && (
                        <div>
                          <p style={{ 
                            margin: '0.25rem 0', 
                            color: '#6b7280',
                          }}>
                            <strong>Department:</strong> {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                            {(employee as any).department.name}
                          </p>
                        </div>
                      )}
                      
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(employee as any)?.approvalStatus && (
                        <div>
                          <p style={{ 
                            margin: '0.25rem 0', 
                            color: '#6b7280',
                          }}>
                            <strong>Status:</strong> 
                            <span style={{
                              display: 'inline-block',
                              marginLeft: '0.5rem',
                              padding: '0.25rem 0.75rem',
                              borderRadius: '0.25rem',
                              backgroundColor: /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                                (employee as any).approvalStatus === 'approved' ? '#d1fae5' : 
                                /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                                (employee as any).approvalStatus === 'pending' ? '#fef3c7' : '#fee2e2',
                              color: /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                                (employee as any).approvalStatus === 'approved' ? '#065f46' :
                                /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                                (employee as any).approvalStatus === 'pending' ? '#92400e' : '#991b1b',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              textTransform: 'capitalize',
                            }}>
                              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                              {(employee as any).approvalStatus}
                            </span>
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div style={{
                      display: 'flex',
                      gap: '0.5rem',
                      marginTop: '1rem',
                      paddingTop: '1rem',
                      borderTop: '1px solid #e5e7eb',
                    }}>
                      <button
                        onClick={() => navigate(`/hod/team/transfer/${employee.id}`)}
                        style={{
                          flex: 1,
                          padding: '0.5rem',
                          backgroundColor: '#2196F3',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                        }}
                      >
                        Transfer
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '2rem' }}>
                No team members found in this department.
              </p>
            )}
          </CardBody>
        </Card>

        {/* Export/Print Actions */}
        <Card style={{ marginTop: '2rem' }}>
          <CardHeader>
            <h3>Actions</h3>
          </CardHeader>
          <CardBody>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem',
            }}>
              <button
                onClick={() => window.print()}
                style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                🖨️ Print Team
              </button>
              <button
                onClick={() => navigate('/hod')}
                style={{
                  padding: '0.75rem 1rem',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: '500',
                }}
              >
                ← Back to Dashboard
              </button>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default DepartmentTeamPage;
