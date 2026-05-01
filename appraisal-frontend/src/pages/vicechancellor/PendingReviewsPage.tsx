/**
 * PendingReviewsPage.tsx
 * Vice Chancellor page to see all objectives pending their review
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { usePendingReviews } from '../../api/hooks/useManagerApi';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../hr/hr.module.css';

interface SelfReview {
  id: string;
  narrative?: string;
  achievements?: string;
  challenges?: string;
  trainingRequests?: string;
  submittedAt?: string;
  employee?: {
    id: string;
    firstName: string;
    lastName: string;
    jobTitle: string;
  };
}

export const PendingReviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: objectives, isLoading, error } = usePendingReviews();

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div>Loading pending reviews...</div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div>Error loading pending reviews</div>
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
            <h1>Pending Reviews</h1>
            <p>
              Review and provide feedback on your team's self-assessments
            </p>
          </div>
        </div>

        {/* Pending Self-Reviews */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
              Self-Assessments Awaiting Review ({objectives?.length || 0})
            </h2>
          </CardHeader>
          <CardBody>
            {objectives && objectives.length > 0 ? (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {objectives.map((selfReview: SelfReview) => (
                  <div
                    key={selfReview.id}
                    style={{
                      padding: '1rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      backgroundColor: '#fff',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr auto',
                        gap: '1rem',
                        alignItems: 'start',
                      }}
                    >
                      <div>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem' }}>
                          Self-Assessment from {selfReview.employee?.firstName} {selfReview.employee?.lastName}
                        </h3>
                        <p
                          style={{
                            margin: '0 0 0.5rem 0',
                            color: '#6b7280',
                            fontSize: '0.875rem',
                          }}
                        >
                          Employee: {selfReview.employee?.firstName}{' '}
                          {selfReview.employee?.lastName} •{' '}
                          {selfReview.employee?.jobTitle}
                        </p>
                        <p
                          style={{
                            margin: '0 0 0.5rem 0',
                            color: '#6b7280',
                            fontSize: '0.875rem',
                          }}
                        >
                          {selfReview.narrative || 'No narrative provided'}
                        </p>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '1rem',
                            fontSize: '0.875rem',
                            marginTop: '0.5rem',
                          }}
                        >
                          <div>
                            <span style={{ color: '#6b7280' }}>Submitted:</span>{' '}
                            {selfReview.submittedAt ? new Date(selfReview.submittedAt).toLocaleDateString() : 'N/A'}
                          </div>
                          <div>
                            <span style={{ color: '#6b7280' }}>Status:</span>{' '}
                            <span
                              style={{
                                backgroundColor: '#fef3c7',
                                color: '#92400e',
                                padding: '0.25rem 0.5rem',
                                borderRadius: '0.25rem',
                                fontSize: '0.75rem',
                              }}
                            >
                              Pending Review
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          navigate(
                            `${routeConfig.manager.reviewForm}?employeeId=${selfReview.employee?.id}&selfReviewId=${selfReview.id}`
                          )
                        }
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#3b82f6',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Review
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No pending reviews. Great job!</p>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
