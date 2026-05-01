import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardBody } from '../../components/ui/Card';
import { useClosedAppraisalCycles } from '../../hooks/useHistory';
import type { AppraisalCycle } from '../../types/appraisal-cycle.types';
import styles from './hr.module.css';

export const HrHistoryPage = () => {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const { data: cyclesResponse, isLoading, error } = useClosedAppraisalCycles(
    (page - 1) * pageSize,
    pageSize
  );

  const [expandedCycleId, setExpandedCycleId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Appraisal Cycles History</h1>
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Appraisal Cycles History</h1>
          <Card style={{ borderColor: '#ef4444', marginTop: '1rem' }}>
            <CardBody>
              <p style={{ color: '#ef4444' }}>Error loading cycle history. Please try again.</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  const cycles = (cyclesResponse?.items || []) as AppraisalCycle[];
  const total = cyclesResponse?.total || 0;
  const totalPages = Math.ceil(total / pageSize);

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: '#9ca3af',
      active: '#3b82f6',
      closed: '#10b981',
    };
    return colors[status] || '#6b7280';
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Appraisal Cycles History</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            View all completed appraisal cycles and their completion statistics
          </p>
        </div>

        {cycles.length === 0 ? (
          <Card>
            <CardBody>
              <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>
                No completed appraisal cycles yet
              </p>
            </CardBody>
          </Card>
        ) : (
          <>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {cycles.map((cycle) => (
                <div
                  key={cycle.id}
                  style={{
                    padding: '1.25rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    borderLeft: `4px solid ${getStatusColor(cycle.status)}`,
                  }}
                  onClick={() =>
                    setExpandedCycleId(
                      expandedCycleId === cycle.id ? null : cycle.id
                    )
                  }
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, marginBottom: '0.5rem' }}>
                        {cycle.name}
                      </h3>
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                        {formatDate(cycle.startDate)} - {formatDate(cycle.endDate)}
                      </p>
                    </div>
                    <div
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '0.375rem',
                        backgroundColor: getStatusColor(cycle.status),
                        color: 'white',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                      }}
                    >
                      {cycle.status.charAt(0).toUpperCase() + cycle.status.slice(1)}
                    </div>
                  </div>

                  {expandedCycleId === cycle.id && (
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div
                          style={{
                            padding: '1rem',
                            backgroundColor: '#f3f4f6',
                            borderRadius: '0.375rem',
                          }}
                        >
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            Department Count
                          </div>
                          <div style={{ fontSize: '1.5rem', fontWeight: '600', marginTop: '0.25rem' }}>
                            {cycle.departments?.length || 0}
                          </div>
                        </div>

                        <div
                          style={{
                            padding: '1rem',
                            backgroundColor: '#f3f4f6',
                            borderRadius: '0.375rem',
                          }}
                        >
                          <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                            Faculty Count
                          </div>
                          <div style={{ fontSize: '1.5rem', fontWeight: '600', marginTop: '0.25rem' }}>
                            {cycle.faculties?.length || 0}
                          </div>
                        </div>
                      </div>

                      <div style={{ marginTop: '1rem' }}>
                        <div style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                          Cycle Deadlines
                        </div>
                        <div style={{ fontSize: '0.875rem', lineHeight: '1.6' }}>
                          <p style={{ margin: '0.25rem 0' }}>
                            • Self-Review Deadline: {formatDate(cycle.selfReviewDeadline)}
                          </p>
                          <p style={{ margin: '0.25rem 0' }}>
                            • Manager Review Deadline: {formatDate(cycle.managerReviewDeadline)}
                          </p>
                          <p style={{ margin: '0.25rem 0' }}>
                            • Appeal Deadline: {formatDate(cycle.appealDeadline)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  marginTop: '2rem',
                }}
              >
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    style={{
                      padding: '0.5rem 0.75rem',
                      borderRadius: '0.375rem',
                      border: '1px solid #d1d5db',
                      backgroundColor: page === p ? '#3b82f6' : '#ffffff',
                      color: page === p ? '#ffffff' : '#374151',
                      cursor: 'pointer',
                      fontSize: '0.875rem',
                      fontWeight: page === p ? '600' : '400',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};
