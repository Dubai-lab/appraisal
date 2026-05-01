/**
 * AppraisalCycleDetailPage.tsx
 * Employee page to view details of a specific appraisal cycle
 */

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useCycleById } from '../../api/hooks/useCyclesApi';
import styles from '../hr/hr.module.css';

export const AppraisalCycleDetailPage: React.FC = () => {
  const { cycleId } = useParams<{ cycleId: string }>();
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  const { data: cycle, isLoading, error } = useCycleById(cycleId || '');

  React.useEffect(() => {
    if (error) {
      addNotification('Failed to load cycle details', 'error');
    }
  }, [error, addNotification]);

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.loadingState}>
          <p>Loading cycle details...</p>
        </div>
      </Layout>
    );
  }

  if (!cycle) {
    return (
      <Layout>
        <Card style={{ backgroundColor: '#fee2e2', borderLeft: '4px solid #ef4444' }}>
          <CardBody>
            <p style={{ margin: 0, color: '#7f1d1d' }}>❌ Cycle not found</p>
          </CardBody>
        </Card>
      </Layout>
    );
  }

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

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

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>{cycle.name}</h1>
            <p>Appraisal cycle details and timeline</p>
          </div>
          <button className={styles.secondaryButton} onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>

        {/* Cycle Overview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          <Card>
            <CardBody>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Status</label>
                <div style={{ marginTop: '0.5rem' }}>
                  <span
                    className={styles.statusBadge}
                    style={{
                      backgroundColor: `${getStatusColor(cycle.status)}20`,
                      color: getStatusColor(cycle.status),
                      padding: '0.5rem 1rem',
                      borderRadius: '0.375rem',
                      display: 'inline-block',
                    }}
                  >
                    {getStatusLabel(cycle.status)}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Start Date</label>
                <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937', fontWeight: '500' }}>
                  {formatDate(cycle.startDate)}
                </p>
              </div>

              <div>
                <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>End Date</label>
                <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937', fontWeight: '500' }}>
                  {formatDate(cycle.endDate)}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              {cycle.selfReviewDeadline && (
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Self-Review Deadline</label>
                  <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937', fontWeight: '500' }}>
                    {formatDate(cycle.selfReviewDeadline)}
                  </p>
                </div>
              )}

              {cycle.managerReviewDeadline && (
                <div>
                  <label style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Manager Review Deadline</label>
                  <p style={{ margin: '0.5rem 0 0 0', color: '#1f2937', fontWeight: '500' }}>
                    {formatDate(cycle.managerReviewDeadline)}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Cycle Objectives */}
        {cycle.objectives && cycle.objectives.length > 0 && (
          <Card style={{ marginBottom: '2rem' }}>
            <CardHeader>
              <h3 style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>Objectives for This Cycle</h3>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {cycle.objectives.map((objective: { id?: string; title?: string; description?: string; weight?: number }, index: number) => (
                  <div
                    key={objective.id || index}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.5rem',
                      borderLeft: '4px solid #3b82f6',
                    }}
                  >
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: '#1f2937' }}>
                      {objective.title || 'Objective'}
                    </div>
                    {objective.description && (
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.5rem 0 0 0' }}>
                        {objective.description}
                      </p>
                    )}
                    {objective.weight && (
                      <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: '0.5rem 0 0 0', fontWeight: '500' }}>
                        Weight: {objective.weight}%
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Mid-Cycle Check-in */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3 style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>Mid-Cycle Check-in</h3>
          </CardHeader>
          <CardBody>
            <p style={{ margin: '0 0 1rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
              Record your mid-cycle progress conversation with your manager. This helps track your development and address any challenges early in the cycle.
            </p>
            <button
              onClick={() => navigate('/employee/checkins')}
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.95rem',
                fontWeight: '600',
              }}
            >
              View Mid-Cycle Check-ins
            </button>
          </CardBody>
        </Card>

        {/* Departments */}
        {cycle.departments && cycle.departments.length > 0 && (
          <Card>
            <CardHeader>
              <h3 style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>Assigned Departments</h3>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {cycle.departments.map((dept) => (
                  <span
                    key={dept.id}
                    style={{
                      padding: '0.5rem 1rem',
                      backgroundColor: '#e0e7ff',
                      color: '#4f46e5',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                    }}
                  >
                    {dept.name}
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
