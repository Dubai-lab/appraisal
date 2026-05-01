/**
 * EmployeeDetailPage.tsx
 * View detailed appraisal information for a specific employee
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useEmployeeMonitoring } from '../../api/hooks/useMonitoringApi';
import styles from '../hr/hr.module.css';

interface Objective {
  id: string;
  title: string;
  description?: string;
  status?: string;
  progress?: number;
  weight?: number;
  rating?: number;
  comments?: string;
  targetCompletionDate?: string;
}

interface Checkin {
  id?: string;
  title: string;
  createdAt: string;
  progress?: number;
  notes?: string;
}

export const EmployeeMonitoringDetailPage: React.FC = () => {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  const { data: employeeData, isLoading, error } = useEmployeeMonitoring(employeeId!);
  const [expandedObjective, setExpandedObjective] = useState<string | null>(null);

  if (!employeeId) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div style={{ color: '#991b1b', padding: '1rem' }}>Invalid employee ID</div>
          <button
            onClick={() => navigate('/vicechancellor/monitoring')}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
            }}
          >
            Back to Monitoring
          </button>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading employee details...</div>
        </div>
      </Layout>
    );
  }

  if (error || !employeeData) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: '0.5rem',
            color: '#991b1b'
          }}>
            <strong>⚠️ Error:</strong> Unable to load employee details
          </div>
          <button
            onClick={() => navigate('/vicechancellor/monitoring')}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
            }}
          >
            Back to Monitoring
          </button>
        </div>
      </Layout>
    );
  }

  const employee = employeeData.employee || {};
  const appraisal = employeeData.appraisal || {};
  const objectives = employeeData.objectives || [];
  const checkins = employeeData.checkins || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return '#dcfce7';
      case 'completed':
        return '#dcfce7';
      case 'in-progress':
        return '#fef08a';
      case 'pending':
        return '#fee2e2';
      default:
        return '#f3f4f6';
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return '#166534';
      case 'completed':
        return '#166534';
      case 'in-progress':
        return '#854d0e';
      case 'pending':
        return '#991b1b';
      default:
        return '#374151';
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Back Button */}
        <button
          onClick={() => navigate('/vicechancellor/monitoring')}
          style={{
            marginBottom: '1rem',
            padding: '0.5rem 1rem',
            backgroundColor: '#e5e7eb',
            color: '#1f2937',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: 'pointer',
            fontWeight: '500',
          }}
        >
          ← Back to Monitoring
        </button>

        {/* Employee Header */}
        <Card>
          <CardHeader className={styles.cardHeader}>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>
              {employee.firstName} {employee.lastName}
            </h1>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0' }}>Email</p>
                <p style={{ fontWeight: '500', margin: 0 }}>{employee.email}</p>
              </div>
              <div>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0' }}>Department</p>
                <p style={{ fontWeight: '500', margin: 0 }}>{employee.department || '-'}</p>
              </div>
              <div>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0' }}>Position</p>
                <p style={{ fontWeight: '500', margin: 0 }}>{employee.jobTitle || '-'}</p>
              </div>
              <div>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0' }}>Manager</p>
                <p style={{ fontWeight: '500', margin: 0 }}>
                  {employee.manager ? `${employee.manager.firstName} ${employee.manager.lastName}` : '-'}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Appraisal Status Summary */}
        <Card style={{ marginTop: '1.5rem' }}>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Current Appraisal Status</h2>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Self-Review</p>
                <span
                  style={{
                    backgroundColor: getStatusColor(appraisal.selfReviewStatus),
                    color: getStatusTextColor(appraisal.selfReviewStatus),
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    display: 'inline-block',
                  }}
                >
                  {appraisal.selfReviewStatus === 'submitted'
                    ? '✓ Submitted (Awaiting HOD Review)'
                    : appraisal.selfReviewStatus === 'in-progress'
                    ? '✎ Draft (Employee Working)'
                    : '⭕ Not Started'}
                </span>
                {appraisal.selfReviewSubmittedAt && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                    Submitted: {new Date(appraisal.selfReviewSubmittedAt).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Manager Review</p>
                <span
                  style={{
                    backgroundColor: appraisal.managerReviewStatus === 'completed' ? '#dcfce7' : '#fee2e2',
                    color: appraisal.managerReviewStatus === 'completed' ? '#166534' : '#991b1b',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    display: 'inline-block',
                  }}
                >
                  {appraisal.managerReviewStatus === 'completed' ? '✓ Completed' : '⏳ Pending'}
                </span>
                {appraisal.managerReviewCompletedAt && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                    {new Date(appraisal.managerReviewCompletedAt).toLocaleDateString()}
                  </p>
                )}
              </div>

              <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Manager Rating</p>
                <p style={{ fontWeight: '600', color: '#3b82f6', margin: 0 }}>
                  {appraisal.managerReviewRating ? `⭐ ${appraisal.managerReviewRating}/5` : '-'}
                </p>
              </div>

              <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
                <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>Overall Status</p>
                <span
                  style={{
                    backgroundColor: appraisal.status === 'completed' ? '#dcfce7' : '#fef08a',
                    color: appraisal.status === 'completed' ? '#166534' : '#854d0e',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    display: 'inline-block',
                  }}
                >
                  {appraisal.status === 'completed' ? '✓ Completed' : '⏳ In Progress'}
                </span>
              </div>
            </div>

            {/* Manager Feedback Section */}
            {appraisal.managerComments && (
              <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#eff6ff', borderLeft: '4px solid #3b82f6', borderRadius: '0.5rem' }}>
                <p style={{ color: '#1e40af', margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600' }}>
                  📝 Manager Feedback
                </p>
                <p style={{ margin: 0, color: '#1f2937' }}>{appraisal.managerComments}</p>
              </div>
            )}

            {/* Manager Recommendation */}
            {appraisal.managerRecommendation && (
              <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f0fdf4', borderLeft: '4px solid #10b981', borderRadius: '0.5rem' }}>
                <p style={{ color: '#166534', margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600' }}>
                  ✓ Recommendation
                </p>
                <p style={{ margin: 0, color: '#1f2937', textTransform: 'capitalize', fontWeight: '500' }}>
                  {appraisal.managerRecommendation}
                </p>
              </div>
            )}

            {/* Workflow Stage Information */}
            <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: '#eff6ff', borderLeft: '4px solid #0ea5e9', borderRadius: '0.5rem' }}>
              <p style={{ color: '#0369a1', margin: '0 0 0.75rem 0', fontSize: '0.875rem', fontWeight: '600' }}>
                📋 Appraisal Workflow Status
              </p>
              <div style={{ fontSize: '0.875rem', color: '#0c4a6e', lineHeight: '1.6' }}>
                {appraisal.selfReviewStatus === 'not-started' && (
                  <p style={{ margin: 0 }}>
                    <strong>Stage 1: Not Started</strong><br/>
                    Employee has not yet begun their self-review
                  </p>
                )}
                {appraisal.selfReviewStatus === 'in-progress' && (
                  <p style={{ margin: 0 }}>
                    <strong>Stage 1: In Progress (Draft)</strong><br/>
                    Employee has started and saved their self-review but has not yet submitted it for HOD review
                  </p>
                )}
                {appraisal.selfReviewStatus === 'submitted' && appraisal.managerReviewStatus === 'pending' && (
                  <p style={{ margin: 0 }}>
                    <strong>Stage 2: Submitted - Awaiting HOD Review</strong><br/>
                    Employee submitted self-review. HOD will now review and provide feedback before sending to Dean.
                  </p>
                )}
                {appraisal.managerReviewStatus === 'completed' && !appraisal.deanReviewStatus && (
                  <p style={{ margin: 0 }}>
                    <strong>Stage 3: HOD Review Completed</strong><br/>
                    HOD has reviewed and provided rating. Awaiting Dean review for consistency check.
                  </p>
                )}
                {appraisal.deanReviewStatus && (
                  <p style={{ margin: 0 }}>
                    <strong>Stage 4: Dean Review In Progress</strong><br/>
                    Dean is reviewing for consistency. Once Dean approves, HOD will agree and employee can view final reviews.
                  </p>
                )}
              </div>
            </div>
            {appraisal.deanReviewStatus && appraisal.deanReviewStatus !== 'pending-dean-review' && (
              <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#fef3f2', borderLeft: '4px solid #ec4899', borderRadius: '0.5rem' }}>
                <p style={{ color: '#be185d', margin: '0 0 0.5rem 0', fontSize: '0.875rem', fontWeight: '600' }}>
                  👤 Dean Review Status
                </p>
                <p style={{ margin: 0, color: '#1f2937', textTransform: 'capitalize', fontWeight: '500' }}>
                  {appraisal.deanReviewStatus.replace('-', ' ')}
                </p>
                {appraisal.deanComments && (
                  <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                    {appraisal.deanComments}
                  </p>
                )}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Objectives */}
        {objectives.length > 0 && (
          <Card style={{ marginTop: '1.5rem' }}>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Objectives ({objectives.length})</h2>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {objectives.map((objective: Objective) => (
                  <div
                    key={objective.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      padding: '1rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      backgroundColor: expandedObjective === objective.id ? '#f9fafb' : 'white',
                    }}
                    onClick={() =>
                      setExpandedObjective(expandedObjective === objective.id ? null : objective.id)
                    }
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: '0 0 0.5rem 0' }}>{objective.title}</h4>
                        <p style={{ color: '#6b7280', margin: '0 0 0.5rem 0', fontSize: '0.875rem' }}>
                          {objective.description}
                        </p>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                          <div>
                            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Progress: </span>
                            <span style={{ fontWeight: '600' }}>{objective.progress || 0}%</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>Target: </span>
                            <span style={{ fontWeight: '600' }}>{objective.targetCompletionDate || '-'}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ marginLeft: '1rem' }}>
                        <span style={{ fontSize: '1.5rem', color: '#9ca3af' }}>
                          {expandedObjective === objective.id ? '▼' : '▶'}
                        </span>
                      </div>
                    </div>

                    {expandedObjective === objective.id && (
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                          <div>
                            <p style={{ color: '#6b7280', margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Status</p>
                            <p style={{ fontWeight: '500', margin: 0 }}>
                              {objective.status || 'In Progress'}
                            </p>
                          </div>
                          <div>
                            <p style={{ color: '#6b7280', margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Weight</p>
                            <p style={{ fontWeight: '500', margin: 0 }}>{objective.weight || '-'}%</p>
                          </div>
                          <div>
                            <p style={{ color: '#6b7280', margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Rating</p>
                            <p style={{ fontWeight: '500', margin: 0 }}>
                              {objective.rating ? `⭐ ${objective.rating}/5` : '-'}
                            </p>
                          </div>
                        </div>
                        {objective.comments && (
                          <div style={{ marginTop: '1rem' }}>
                            <p style={{ color: '#6b7280', margin: '0 0 0.25rem 0', fontSize: '0.875rem' }}>Comments</p>
                            <p style={{ margin: 0, color: '#374151' }}>{objective.comments}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Check-ins */}
        {checkins.length > 0 && (
          <Card style={{ marginTop: '1.5rem' }}>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Recent Check-ins ({checkins.length})</h2>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {checkins.map((checkin: Checkin, index: number) => (
                  <div
                    key={checkin.id || index}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.5rem',
                      borderLeft: '4px solid #3b82f6',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontWeight: '500' }}>📊 {checkin.title}</p>
                        <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                          {new Date(checkin.createdAt).toLocaleDateString()} at{' '}
                          {new Date(checkin.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      {checkin.progress && (
                        <div style={{
                          padding: '0.5rem 0.75rem',
                          backgroundColor: '#dbeafe',
                          color: '#1e40af',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          marginLeft: '1rem',
                        }}>
                          {checkin.progress}% Complete
                        </div>
                      )}
                    </div>
                    {checkin.notes && (
                      <p style={{ margin: '0.75rem 0 0 0', color: '#374151', fontSize: '0.875rem' }}>
                        {checkin.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        )}

        {objectives.length === 0 && checkins.length === 0 && (
          <Card style={{ marginTop: '1.5rem' }}>
            <CardBody>
              <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                No objectives or check-ins recorded yet for this employee
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
