/**
 * HOD Review Dean Feedback List Page
 * Shows HOD all reviews where dean has provided feedback and they need to respond
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import axiosInstance from '../../api/axiosConfig';
import { routeConfig } from '../../routes/routeConfig';
import styles from './hod.module.css';

export const ReviewDeanFeedbackListPage = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch pending dean feedback for HOD
  const { data: feedbackData, isLoading, error } = useQuery({
    queryKey: ['hod-pending-feedback', page],
    queryFn: async () => {
      try {
        const response = await axiosInstance.get('/reviews/my-reviews', {
          params: { skip: (page - 1) * itemsPerPage, take: itemsPerPage }
        });
        return response.data;
      } catch {
        return {
          data: [],
          total: 0,
          message: 'No pending dean feedback found'
        };
      }
    },
  });

  const feedbacks = feedbackData?.data || [];
  const totalFeedbacks = feedbackData?.total || 0;
  const totalPages = Math.ceil(totalFeedbacks / itemsPerPage);

  const handleViewFeedback = (reviewId: string) => {
    navigate(routeConfig.dean.reviewCollaboration(reviewId));
  };

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Review Dean Feedback</h1>
          <Card>
            <CardBody>
              <p>Loading pending feedback...</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Review Dean Feedback</h1>
          <Card>
            <CardBody>
              <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700">
                  Error loading feedback: {String(error)}
                </p>
              </div>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Review Dean Feedback</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            View and respond to dean's feedback on your manager reviews
          </p>
        </div>

        <Card>
          <CardHeader>
            <h3>Your Submitted Reviews ({totalFeedbacks})</h3>
          </CardHeader>
          <CardBody>
            {feedbacks.length > 0 ? (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Employee</th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Department</th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Status</th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>Submitted</th>
                        <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {feedbacks.map((feedback: any) => (
                        <tr key={feedback.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={{ padding: '1rem' }}>
                            <div>
                              <div style={{ fontWeight: '500' }}>
                                {feedback.employee.firstName} {feedback.employee.lastName}
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '1rem', color: '#6b7280' }}>
                            {feedback.employee.department.name}
                          </td>
                          <td style={{ padding: '1rem' }}>
                            <span style={{
                              backgroundColor: 
                                feedback.deanReviewStatus === 'pending-dean-review' ? '#dbeafe' :
                                feedback.agreementStatus === 'hod-agreed' ? '#dcfce7' :
                                feedback.agreementStatus === 'hod-disagreed' ? '#fef3c7' : '#fee2e2',
                              color: 
                                feedback.deanReviewStatus === 'pending-dean-review' ? '#1e40af' :
                                feedback.agreementStatus === 'hod-agreed' ? '#166534' :
                                feedback.agreementStatus === 'hod-disagreed' ? '#92400e' : '#991b1b',
                              padding: '0.25rem 0.75rem',
                              borderRadius: '4px',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                            }}>
                              {feedback.message}
                            </span>
                          </td>
                          <td style={{ padding: '1rem', color: '#6b7280' }}>
                            {new Date(feedback.submittedAt).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            <button
                              onClick={() => handleViewFeedback(feedback.id)}
                              disabled={feedback.deanReviewStatus === 'pending-dean-review'}
                              style={{
                                backgroundColor: feedback.deanReviewStatus === 'pending-dean-review' ? '#d1d5db' : '#3b82f6',
                                color: 'white',
                                border: 'none',
                                padding: '0.5rem 1rem',
                                borderRadius: '4px',
                                cursor: feedback.deanReviewStatus === 'pending-dean-review' ? 'not-allowed' : 'pointer',
                                fontSize: '0.9rem',
                              }}
                            >
                              {feedback.deanReviewStatus === 'pending-dean-review' ? 'Pending Dean' : 'Review Feedback'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem' }}>
                    <button
                      onClick={() => setPage(Math.max(1, page - 1))}
                      disabled={page === 1}
                      style={{
                        padding: '0.5rem 1rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        backgroundColor: page === 1 ? '#f3f4f6' : 'white',
                        cursor: page === 1 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      Previous
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>Page {page} of {totalPages}</span>
                    </div>
                    <button
                      onClick={() => setPage(Math.min(totalPages, page + 1))}
                      disabled={page === totalPages}
                      style={{
                        padding: '0.5rem 1rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        backgroundColor: page === totalPages ? '#f3f4f6' : 'white',
                        cursor: page === totalPages ? 'not-allowed' : 'pointer',
                      }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                <p>No submitted reviews yet.</p>
                <p style={{ fontSize: '0.9rem', color: '#9ca3af' }}>Submit a review to see it here waiting for dean evaluation</p>
                <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Dean feedback will appear here once reviews have been evaluated.
                </p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default ReviewDeanFeedbackListPage;