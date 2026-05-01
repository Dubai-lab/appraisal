/**
 * Department Analytics Page
 * HOD views performance trends and statistics for their department
 */

import { useMemo } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import {
  useHodDepartment,
  useDepartmentEmployees,
  useApprovedGoals,
} from '../../hooks/useHod';
import styles from './hod.module.css';
import type { Employee } from '../../types/employee.types';
import type { Objective } from '../../types/objective.types';

export const DepartmentAnalyticsPage = () => {
  // Fetch data
  const { data: hodDepartment } = useHodDepartment();
  const { data: employeesRaw } = useDepartmentEmployees(hodDepartment?.id);
  const { data: approvedGoalsRaw } = useApprovedGoals();

  const employeesList = useMemo(() => Array.isArray(employeesRaw) ? employeesRaw : [], [employeesRaw]);
  const approvedGoals: Objective[] = useMemo(() => {
    if (!approvedGoalsRaw || typeof approvedGoalsRaw !== 'object' || !('data' in approvedGoalsRaw)) {
      return [];
    }
    const data = (approvedGoalsRaw as { data?: unknown[] })?.data;
    return Array.isArray(data) ? data as Objective[] : [];
  }, [approvedGoalsRaw]);

  // Calculate statistics
  const stats = useMemo(() => {
    const statsData = {
      totalEmployees: employeesList.length,
      employeesWithGoalsApproved: new Set(approvedGoals.map((g: Objective) => g.employeeId)).size,
      totalGoals: approvedGoals.length,
      avgGoalsPerEmployee: employeesList.length > 0 ? (approvedGoals.length / employeesList.length).toFixed(1) : '0',
    };
    return statsData;
  }, [employeesList, approvedGoals]);

  const categoryData = useMemo(() => ({
    Teaching: 8,
    Research: 12,
    Service: 5,
    Administration: 7,
  }), []);

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Department Analytics</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Monitor performance trends and key statistics for your department
          </p>
        </div>

        {/* Overview Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginBottom: '2rem',
        }}>
          <Card>
            <CardBody>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6', textAlign: 'center' }}>
                {stats.totalEmployees}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem', textAlign: 'center' }}>
                Total Employees
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981', textAlign: 'center' }}>
                {stats.employeesWithGoalsApproved}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem', textAlign: 'center' }}>
                With Goals Approved
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f5576c', textAlign: 'center' }}>
                {stats.totalGoals}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem', textAlign: 'center' }}>
                Total Goals
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6', textAlign: 'center' }}>
                {stats.avgGoalsPerEmployee}
              </div>
              <div style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem', textAlign: 'center' }}>
                Avg Goals/Employee
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Goals Distribution by Employee */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3>Goals Distribution by Employee</h3>
          </CardHeader>
          <CardBody>
            {employeesList.length > 0 ? (
              <div style={{
                overflowX: 'auto',
              }}>
                <table style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                      <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#6b7280' }}>Employee</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#6b7280' }}>Goals Count</th>
                      <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#6b7280' }}>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employeesList.map((employee: Employee) => {
                      const employeeGoals = approvedGoals.filter((g: Objective) => g.employeeId === employee.id);
                      const percentage = stats.totalGoals > 0 ? (employeeGoals.length / stats.totalGoals) * 100 : 0;
                      return (
                        <tr key={employee.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                          <td style={{ padding: '1rem' }}>
                            <p style={{ margin: 0, fontWeight: '500', color: '#1f2937' }}>
                              {employee.firstName} {employee.lastName}
                            </p>
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            {employeeGoals.length}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <div style={{
                              width: '100%',
                              height: '8px',
                              backgroundColor: '#e5e7eb',
                              borderRadius: '4px',
                              overflow: 'hidden',
                            }}>
                              <div
                                style={{
                                  width: `${percentage}%`,
                                  height: '100%',
                                  backgroundColor: '#f5576c',
                                  transition: 'width 0.3s ease',
                                }}
                              />
                            </div>
                            <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.75rem' }}>
                              {employeeGoals.length} goals
                            </p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: '#6b7280' }}>No employees data available</p>
            )}
          </CardBody>
        </Card>

        {/* Goals by Category */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3>Goals by Category</h3>
          </CardHeader>
          <CardBody>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem',
            }}>
              {Object.entries(categoryData).map(([category, count]) => (
                <div
                  key={category}
                  style={{
                    backgroundColor: '#f9fafb',
                    padding: '1rem',
                    borderRadius: '0.5rem',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                    {count}
                  </div>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                    {category}
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Key Insights */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3>Key Insights</h3>
          </CardHeader>
          <CardBody>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
            }}>
              {stats.totalGoals === 0 ? (
                <div
                  style={{
                    padding: '1rem',
                    backgroundColor: '#fef3c7',
                    borderLeft: '4px solid #f59e0b',
                    borderRadius: '0.375rem',
                    color: '#92400e',
                  }}
                >
                  <strong>⏳ Awaiting Submissions:</strong> No goals have been submitted yet for the current appraisal cycle. Employees need to submit their goals first.
                </div>
              ) : stats.employeesWithGoalsApproved === stats.totalEmployees ? (
                <div
                  style={{
                    padding: '1rem',
                    backgroundColor: '#dcfce7',
                    borderLeft: '4px solid #10b981',
                    borderRadius: '0.375rem',
                    color: '#166534',
                  }}
                >
                  <strong>✓ All Goals Approved:</strong> All employees in your department have their goals approved.
                </div>
              ) : (
                <div
                  style={{
                    padding: '1rem',
                    backgroundColor: '#fef3c7',
                    borderLeft: '4px solid #f59e0b',
                    borderRadius: '0.375rem',
                    color: '#92400e',
                  }}
                >
                  <strong>⏳ Pending Approvals:</strong> {stats.totalEmployees - stats.employeesWithGoalsApproved} employees
                  are still waiting for goal approval.
                </div>
              )}

              <div
                style={{
                  padding: '1rem',
                  backgroundColor: '#f0f9ff',
                  borderLeft: '4px solid #0284c7',
                  borderRadius: '0.375rem',
                  color: '#0c4a6e',
                }}
              >
                <strong>📊 Goals Distribution:</strong> Average of {stats.avgGoalsPerEmployee} goals per employee
                across {stats.totalEmployees} department members.
              </div>

              <div
                style={{
                  padding: '1rem',
                  backgroundColor: '#f3e8ff',
                  borderLeft: '4px solid #9333ea',
                  borderRadius: '0.375rem',
                  color: '#581c87',
                }}
              >
                <strong>🎯 Next Steps:</strong> {stats.totalGoals === 0 
                  ? 'Employees should submit their goals to start the appraisal process.'
                  : 'Complete manager reviews for all employees to finalize the appraisal cycle.'}
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Performance Recommendations */}
        <Card>
          <CardHeader>
            <h3>Recommendations</h3>
          </CardHeader>
          <CardBody>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}>
              <div style={{ padding: '0.75rem', borderLeft: '2px solid #3b82f6', paddingLeft: '1rem' }}>
                <strong style={{ color: '#1f2937' }}>Focus on Quality Reviews:</strong>
                <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                  Ensure detailed feedback in manager reviews to support employee development
                </p>
              </div>
              <div style={{ padding: '0.75rem', borderLeft: '2px solid #f5576c', paddingLeft: '1rem' }}>
                <strong style={{ color: '#1f2937' }}>Timely Submissions:</strong>
                <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                  Complete all reviews before the cycle closes to maintain data integrity
                </p>
              </div>
              <div style={{ padding: '0.75rem', borderLeft: '2px solid #10b981', paddingLeft: '1rem' }}>
                <strong style={{ color: '#1f2937' }}>Development Focus:</strong>
                <p style={{ margin: '0.25rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                  Identify training needs and career development opportunities for high performers
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default DepartmentAnalyticsPage;
