/**
 * EmployeeProfilePage.tsx
 * Manager views employee profile and existing manager reviews
 */

import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import {
  useEmployeeDetails,
  useEmployeeManagerReviews,
} from '../../api/hooks/useManagerApi';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../hr/hr.module.css';

export const EmployeeProfilePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const employeeId = searchParams.get('employeeId');

  const { data: employee, isLoading: employeeLoading } = useEmployeeDetails(
    employeeId || ''
  );
  const { data: reviews, isLoading: reviewsLoading } =
    useEmployeeManagerReviews(employeeId || '');

  if (!employeeId) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div>No employee selected</div>
        </div>
      </Layout>
    );
  }

  if (employeeLoading || reviewsLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>Loading employee profile...</div>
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
            <h1>Employee Profile</h1>
            <p>
              View {employee?.firstName} {employee?.lastName}'s profile and submitted reviews
            </p>
          </div>
          <button
            onClick={() => navigate(routeConfig.manager.team)}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#6b7280',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            ← Back to Team
          </button>
        </div>

        {/* Employee Details */}
        {employee && (
          <Card style={{ marginBottom: '2rem' }}>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                {employee.firstName} {employee.lastName}
              </h2>
              <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.95rem' }}>
                {employee.jobTitle}
              </p>
            </CardHeader>
            <CardBody>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ wordWrap: 'break-word', overflowWrap: 'break-word', boxSizing: 'border-box' }}>
                  <strong>Department:</strong> {employee.department?.name}
                </div>
                <div style={{ wordWrap: 'break-word', overflowWrap: 'break-word', boxSizing: 'border-box' }}>
                  <strong>Email:</strong> {employee.email}
                </div>
                <div style={{ wordWrap: 'break-word', overflowWrap: 'break-word', boxSizing: 'border-box' }}>
                  <strong>Status:</strong> {employee.approvalStatus || 'Active'}
                </div>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Manager Reviews */}
        {reviews && reviews.length > 0 ? (
          <Card>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Manager Reviews Submitted</h2>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    style={{
                      padding: '1rem',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.5rem',
                      borderLeft: '4px solid #3b82f6',
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Objective</span>
                        <p style={{ margin: '0.5rem 0 0 0', fontWeight: '600', wordWrap: 'break-word' }}>
                          {review.objective?.title}
                        </p>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Rating</span>
                        <p style={{ margin: '0.5rem 0 0 0', fontWeight: '600', fontSize: '1.25rem', color: '#3b82f6' }}>
                          {review.rating}/5 ⭐
                        </p>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Submitted</span>
                        <p style={{ margin: '0.5rem 0 0 0', fontWeight: '600' }}>
                          {new Date(review.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {review.comments && (
                      <div style={{ marginBottom: '1rem' }}>
                        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Comments</span>
                        <p style={{ margin: '0.5rem 0 0 0', wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'pre-wrap' }}>
                          {review.comments}
                        </p>
                      </div>
                    )}

                    {review.recommendation && (
                      <div>
                        <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>Recommendation</span>
                        <p style={{ margin: '0.5rem 0 0 0', wordWrap: 'break-word', overflowWrap: 'break-word', whiteSpace: 'pre-wrap' }}>
                          {review.recommendation}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Manager Reviews</h2>
            </CardHeader>
            <CardBody>
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                  No manager reviews submitted for this employee yet.
                </p>
                <button
                  onClick={() =>
                    navigate(`${routeConfig.manager.reviews}`)
                  }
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
                  Provide Review
                </button>
              </div>
            </CardBody>
          </Card>
        )}
      </div>
    </Layout>
  );
};
