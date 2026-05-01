/**
 * ViceChancellorReviewFormPage.tsx
 * Vice Chancellor form to review and monitor system assessments
 * Shows the user's self-assessment for reference
 */

import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import {
  useEmployeeDetails,
  useEmployeeSelfReview,
  useSubmitManagerReview,
} from '../../api/hooks/useManagerApi';
import { useNotification } from '../../hooks/useNotification';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../hr/hr.module.css';

export const ViceChancellorReviewFormPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { addNotification } = useNotification();
  const employeeId = searchParams.get('employeeId');
  const selfReviewId = searchParams.get('selfReviewId');

  const navigate = useNavigate();
  const [rating, setRating] = useState<number>(0);
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const { data: employee, isLoading: employeeLoading } = useEmployeeDetails(
    employeeId || ''
  );
  const { data: selfReviews, isLoading: reviewsLoading } =
    useEmployeeSelfReview(employeeId || '');
  const mutation = useSubmitManagerReview();

  if (!employeeId || !selfReviewId) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div>Missing user or assessment information</div>
        </div>
      </Layout>
    );
  }

  if (employeeLoading || reviewsLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>Loading...</div>
        </div>
      </Layout>
    );
  }

  const handleSubmit = async () => {
    if (!rating) {
      addNotification('Please provide a rating', 'error');
      return;
    }

    try {
      await mutation.mutateAsync({
        selfReviewId,
        data: { rating, comments, recommendation },
      });
      addNotification('Review submitted successfully!', 'success');
      setTimeout(() => {
        navigate(routeConfig.manager.team);
      }, 1500);
    } catch (error: unknown) {
      let errorMsg = 'Failed to submit review';
      if (error instanceof Error) {
        errorMsg = error.message;
      }
      addNotification(errorMsg, 'error');
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Monitor & Review Assessment</h1>
            <p>
              Monitoring assessment from {employee?.firstName} {employee?.lastName}
            </p>
          </div>
          <button
            onClick={() => navigate(routeConfig.manager.reviews)}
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
            ← Back
          </button>
        </div>

        {/* Self Assessment - Read Only */}
        {selfReviews && selfReviews.length > 0 && (
          <Card style={{ marginBottom: '2rem', backgroundColor: '#f9fafb' }}>
            <CardHeader>
              <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
                User's Self Assessment
              </h2>
              <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
                For reference only - monitoring what the user submitted
              </p>
            </CardHeader>
            <CardBody>
              {selfReviews.map((review) => (
                <div key={review.id} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {review.narrative && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.95rem' }}>
                        What did you accomplish?
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          padding: '1rem',
                          backgroundColor: 'white',
                          borderRadius: '0.375rem',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                          whiteSpace: 'pre-wrap',
                          fontSize: '0.9rem',
                          color: '#1f2937',
                        }}
                      >
                        {review.narrative}
                      </p>
                    </div>
                  )}

                  {review.achievements && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.95rem' }}>
                        Key Achievements
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          padding: '1rem',
                          backgroundColor: 'white',
                          borderRadius: '0.375rem',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                          whiteSpace: 'pre-wrap',
                          fontSize: '0.9rem',
                          color: '#1f2937',
                        }}
                      >
                        {review.achievements}
                      </p>
                    </div>
                  )}

                  {review.challenges && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.95rem' }}>
                        Challenges Faced
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          padding: '1rem',
                          backgroundColor: 'white',
                          borderRadius: '0.375rem',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                          whiteSpace: 'pre-wrap',
                          fontSize: '0.9rem',
                          color: '#1f2937',
                        }}
                      >
                        {review.challenges}
                      </p>
                    </div>
                  )}

                  {review.trainingRequests && (
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151', fontSize: '0.95rem' }}>
                        Training Needs
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          padding: '1rem',
                          backgroundColor: 'white',
                          borderRadius: '0.375rem',
                          wordWrap: 'break-word',
                          overflowWrap: 'break-word',
                          whiteSpace: 'pre-wrap',
                          fontSize: '0.9rem',
                          color: '#1f2937',
                        }}
                      >
                        {review.trainingRequests}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </CardBody>
          </Card>
        )}

        {/* Vice Chancellor Review Form */}
        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Your Monitoring & Feedback</h2>
            <p style={{ margin: '0.5rem 0 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
              Provide your assessment and feedback based on the self-assessment above
            </p>
          </CardHeader>
          <CardBody>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%' }}
            >
              {/* Rating */}
              <div style={{ width: '100%' }}>
                <label
                  style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#1f2937',
                  }}
                >
                  Rating (1-5) * <span style={{ color: '#ef4444' }}>Required</span>
                </label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  style={{
                    width: '100%',
                    maxWidth: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    boxSizing: 'border-box',
                    fontSize: '0.95rem',
                  }}
                >
                  <option value={0}>-- Select a rating --</option>
                  <option value={1}>1 - Poor</option>
                  <option value={2}>2 - Below Average</option>
                  <option value={3}>3 - Average</option>
                  <option value={4}>4 - Good</option>
                  <option value={5}>5 - Excellent</option>
                </select>
              </div>

              {/* Comments */}
              <div style={{ width: '100%' }}>
                <label
                  style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#1f2937',
                  }}
                >
                  Monitoring Notes & Observations
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Provide detailed monitoring feedback on the user's performance..."
                  rows={4}
                  style={{
                    width: '100%',
                    maxWidth: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Recommendation */}
              <div style={{ width: '100%' }}>
                <label
                  style={{
                    display: 'block',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#1f2937',
                  }}
                >
                  System Recommendations
                </label>
                <textarea
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  placeholder="Any recommendations for system improvements, training, or development..."
                  rows={3}
                  style={{
                    width: '100%',
                    maxWidth: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                    boxSizing: 'border-box',
                    resize: 'vertical',
                    fontSize: '0.95rem',
                    fontFamily: 'inherit',
                  }}
                />
              </div>

              {/* Actions */}
              <div
                style={{
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'flex-end',
                  flexWrap: 'wrap',
                  width: '100%',
                  marginTop: '1rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid #e5e7eb',
                }}
              >
                <button
                  onClick={() => navigate(routeConfig.manager.reviews)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#f3f4f6',
                    color: '#1f2937',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    minWidth: 'fit-content',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={mutation.isPending}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: mutation.isPending ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    opacity: mutation.isPending ? 0.6 : 1,
                    minWidth: 'fit-content',
                  }}
                >
                  {mutation.isPending ? '⏳ Submitting...' : '✓ Submit Assessment'}
                </button>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
