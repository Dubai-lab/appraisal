/**
 * AppraisalCyclesPage.tsx
 * Employee page to view appraisal cycles assigned to their department
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useAuth } from '../../hooks/useAuth';
import { useCyclesByDepartment } from '../../api/hooks/useCyclesApi';
import { useSelfReview } from '../../api/hooks/useReviewApi';
import styles from '../hr/hr.module.css';
import type { AppraisalCycle } from '../../types/appraisal-cycle.types';

export const AppraisalCyclesPage: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const { user } = useAuth();

  // Get employee's department from user data
  const employeeId = user?.employee?.id;
  const departmentId = user?.employee?.department?.id;
  const { data: cycles, isLoading, error } = useCyclesByDepartment(departmentId || '');
  const { data: selfReview } = useSelfReview(employeeId || '');

  // Check if self-review has been submitted for active cycle
  const selfReviewSubmitted = selfReview && selfReview.status === 'submitted';

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'active':
        return '#10b981';
      case 'draft':
        return '#f59e0b';
      case 'closed':
        return '#6b7280';
      default:
        return '#6b7280';
    }
  };

  const getStatusLabel = (status: string): string => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

  React.useEffect(() => {
    if (error) {
      addNotification('Failed to load appraisal cycles', 'error');
    }
  }, [error, addNotification]);

  const handleStartAppraisal = (cycle: AppraisalCycle) => {
    // Navigate to self-review page with cycle ID
    navigate(`/employee/self-review?cycleId=${cycle.id}`);
  };

  const handleViewDetails = (cycle: AppraisalCycle) => {
    navigate(`/employee/cycle/${cycle.id}`);
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Appraisal Cycles</h1>
            <p>View and participate in appraisal cycles for your department</p>
          </div>
        </div>

        {/* Info Message */}
        {!departmentId && (
          <Card style={{ backgroundColor: '#fef3c7', borderLeft: '4px solid #f59e0b', marginBottom: '2rem' }}>
            <CardBody>
              <p style={{ margin: 0, color: '#92400e' }}>
                ⚠️ Your department information is not configured. Please contact your administrator.
              </p>
            </CardBody>
          </Card>
        )}

        {/* Cycles List */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1f2937' }}>Active Appraisal Cycles</h2>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading cycles...</p>
              </div>
            ) : cycles && cycles.length > 0 ? (
              <div className={styles.employeeTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Cycle Name</th>
                      <th>Start Date</th>
                      <th>End Date</th>
                      <th>Self-Review Deadline</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cycles.map((cycle) => (
                      <tr key={cycle.id}>
                        <td>
                          <strong>{cycle.name}</strong>
                        </td>
                        <td>{formatDate(cycle.startDate)}</td>
                        <td>{formatDate(cycle.endDate)}</td>
                        <td>{formatDate(cycle.selfReviewDeadline)}</td>
                        <td>
                          <span
                            className={styles.statusBadge}
                            style={{
                              backgroundColor: `${getStatusColor(cycle.status)}20`,
                              color: getStatusColor(cycle.status),
                            }}
                          >
                            {getStatusLabel(cycle.status)}
                          </span>
                        </td>
                        <td>
                          <button
                            className={styles.viewButton}
                            onClick={() => handleViewDetails(cycle)}
                            style={{ marginRight: '0.5rem' }}
                          >
                            View
                          </button>
                          {cycle.status === 'active' && !selfReviewSubmitted && (
                            <button
                              className={styles.primaryButton}
                              onClick={() => handleStartAppraisal(cycle)}
                            >
                              Start
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>📭 No appraisal cycles assigned to your department</p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Timeline Info */}
        <Card style={{ marginTop: '2rem' }}>
          <CardHeader>
            <h3 style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>Appraisal Process Timeline</h3>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Step 1</div>
                <div style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginTop: '0.5rem' }}>Self-Assessment</div>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                  Complete your self-review based on assigned objectives
                </p>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Step 2</div>
                <div style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginTop: '0.5rem' }}>Manager Review</div>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                  Your manager will provide feedback and ratings
                </p>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Step 3</div>
                <div style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginTop: '0.5rem' }}>Appeal Window</div>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                  If you disagree, submit an appeal during the review window
                </p>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '500' }}>Step 4</div>
                <div style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937', marginTop: '0.5rem' }}>Finalized</div>
                <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                  Your appraisal is finalized after all reviews complete
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
