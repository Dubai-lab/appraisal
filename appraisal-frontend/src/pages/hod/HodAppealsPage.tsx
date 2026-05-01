/**
 * HodAppealsPage.tsx
 * HOD page to handle employee appeals
 */

import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHodAppeals, useAppealDetail, useProvideHodFeedback, useProvideHodAgreement } from '../../hooks/useAppeals';
import styles from './hod.module.css';

interface FeedbackForm {
  feedback: string;
}

interface AgreementForm {
  agreed: boolean;
  comments: string;
}

export const HodAppealsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending-feedback' | 'pending-agreement'>('pending-feedback');
  const [page, setPage] = useState(1);
  const [selectedAppealId, setSelectedAppealId] = useState<string | undefined>();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState<FeedbackForm>({ feedback: '' });
  const [agreementForm, setAgreementForm] = useState<AgreementForm>({ agreed: false, comments: '' });

  const itemsPerPage = 25;
  const statusFilter = activeTab === 'pending-feedback' ? 'pending-hod-feedback' : 'pending-hod-agreement';

  const { data: appealsData, isLoading } = useHodAppeals({
    skip: (page - 1) * itemsPerPage,
    take: itemsPerPage,
    status: statusFilter,
  });

  const { data: selectedAppeal } = useAppealDetail(selectedAppealId);
  const provideFeedback = useProvideHodFeedback();
  const provideAgreement = useProvideHodAgreement();

  const appeals = appealsData?.data || [];
  const totalAppeals = appealsData?.total || 0;
  const totalPages = Math.ceil(totalAppeals / itemsPerPage);

  const handleOpenFeedback = (appealId: string) => {
    setSelectedAppealId(appealId);
    setShowFeedbackModal(true);
    setFeedbackForm({ feedback: '' });
  };

  const handleOpenAgreement = (appealId: string) => {
    setSelectedAppealId(appealId);
    setShowAgreementModal(true);
    setAgreementForm({ agreed: false, comments: '' });
  };

  const handleCloseModals = () => {
    setShowFeedbackModal(false);
    setShowAgreementModal(false);
    setSelectedAppealId(undefined);
  };

  const handleSubmitFeedback = async () => {
    if (!selectedAppealId || !feedbackForm.feedback.trim()) {
      alert('Please provide feedback');
      return;
    }

    try {
      await provideFeedback.mutateAsync({
        appealId: selectedAppealId,
        feedback: feedbackForm.feedback.trim(),
      });
      handleCloseModals();
    } catch (error) {
      console.error('Error submitting feedback:', error);
    }
  };

  const handleSubmitAgreement = async () => {
    if (!selectedAppealId) {
      alert('Please select an option');
      return;
    }

    try {
      await provideAgreement.mutateAsync({
        appealId: selectedAppealId,
        agreed: agreementForm.agreed,
        comments: agreementForm.comments.trim(),
      });
      handleCloseModals();
    } catch (error) {
      console.error('Error submitting agreement:', error);
    }
  };

  const getStatusBadgeColor = (status: unknown): { bg: string; text: string } => {
    const statusStr = String(status);
    switch (statusStr) {
      case 'pending-hod-feedback':
        return { bg: '#fef3c7', text: '#b45309' };
      case 'pending-dean-decision':
        return { bg: '#dbeafe', text: '#0369a1' };
      case 'pending-hod-agreement':
        return { bg: '#e0e7ff', text: '#4f46e5' };
      case 'finalized':
        return { bg: '#d1fae5', text: '#166534' };
      default:
        return { bg: '#f3f4f6', text: '#374151' };
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Handle Appeals</h1>
          <Card>
            <CardBody>
              <p>Loading appeals...</p>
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
          <h1>Handle Employee Appeals</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Review and provide feedback on appeals from your department employees
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb' }}>
          <button
            onClick={() => {
              setActiveTab('pending-feedback');
              setPage(1);
            }}
            style={{
              padding: '1rem 1.5rem',
              backgroundColor: activeTab === 'pending-feedback' ? 'white' : 'transparent',
              borderBottom: activeTab === 'pending-feedback' ? '2px solid #3b82f6' : 'none',
              color: activeTab === 'pending-feedback' ? '#3b82f6' : '#6b7280',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Pending My Feedback
          </button>
          <button
            onClick={() => {
              setActiveTab('pending-agreement');
              setPage(1);
            }}
            style={{
              padding: '1rem 1.5rem',
              backgroundColor: activeTab === 'pending-agreement' ? 'white' : 'transparent',
              borderBottom: activeTab === 'pending-agreement' ? '2px solid #3b82f6' : 'none',
              color: activeTab === 'pending-agreement' ? '#3b82f6' : '#6b7280',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Pending My Agreement
          </button>
        </div>

        {/* Appeals Table */}
        <Card>
          <CardHeader>
            <h3>
              {activeTab === 'pending-feedback' ? 'Appeals Pending My Feedback' : 'Appeals Pending My Agreement'} ({totalAppeals} total)
            </h3>
          </CardHeader>
          <CardBody>
            {appeals.length > 0 ? (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                          Employee
                        </th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                          Original Rating
                        </th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                          Appeal Date
                        </th>
                        <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                          Status
                        </th>
                        <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {appeals.map((appeal: Record<string, unknown>) => {
                        const statusColor = getStatusBadgeColor(appeal.status);
                        const submittedBy = appeal.submittedBy as Record<string, unknown> | undefined;
                        const managerReview = appeal.managerReview as Record<string, unknown> | undefined;
                        const rating = managerReview?.rating as number | undefined;
                        const submittedAt = appeal.submittedAt as string | Date | undefined;
                        const appealId = appeal.id as string;
                        const appealStatus = appeal.status as string;
                        return (
                          <tr key={appealId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '1rem' }}>
                              <div>
                                <div style={{ fontWeight: '500' }}>
                                  {String(submittedBy?.firstName)} {String(submittedBy?.lastName)}
                                </div>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                                  {String(submittedBy?.email)}
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <span
                                style={{
                                  backgroundColor: '#e0e7ff',
                                  color: '#4f46e5',
                                  padding: '0.25rem 0.75rem',
                                  borderRadius: '4px',
                                  fontSize: '0.9rem',
                                }}
                              >
                                {String(rating || 0)}/5
                              </span>
                            </td>
                            <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#6b7280' }}>
                              {submittedAt ? new Date(submittedAt).toLocaleDateString() : '-'}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <span
                                style={{
                                  backgroundColor: statusColor.bg,
                                  color: statusColor.text,
                                  padding: '0.25rem 0.75rem',
                                  borderRadius: '4px',
                                  fontSize: '0.85rem',
                                  textTransform: 'capitalize',
                                }}
                              >
                                {String(appealStatus).replace('pending-hod-', '').replace('-', ' ')}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              {activeTab === 'pending-feedback' && appealStatus === 'pending-hod-feedback' && (
                                <button
                                  onClick={() => handleOpenFeedback(appealId)}
                                  style={{
                                    backgroundColor: '#3b82f6',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem',
                                  }}
                                >
                                  Provide Feedback
                                </button>
                              )}
                              {activeTab === 'pending-agreement' && appealStatus === 'pending-hod-agreement' && (
                                <button
                                  onClick={() => handleOpenAgreement(appealId)}
                                  style={{
                                    backgroundColor: '#059669',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.9rem',
                                  }}
                                >
                                  Review & Agree
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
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
                    <span>Page {page} of {totalPages || 1}</span>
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
              </>
            ) : (
              <p style={{ textAlign: 'center', color: '#6b7280' }}>
                No appeals found for your department
              </p>
            )}
          </CardBody>
        </Card>

        {/* Feedback Modal */}
        {showFeedbackModal && selectedAppeal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
            onClick={handleCloseModals}
          >
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '90%',
                maxWidth: '700px',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: '2rem', borderBottom: '1px solid #e5e7eb' }}>
                <h2>Provide Feedback on Appeal</h2>
                <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
                  {selectedAppeal.submittedBy?.firstName} {selectedAppeal.submittedBy?.lastName}
                </p>
              </div>

              <div style={{ padding: '2rem' }}>
                {/* Appeal Statement */}
                <div style={{ marginBottom: '2rem', backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Employee Appeal Statement</h3>
                  <div
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '4px',
                      lineHeight: '1.6',
                      border: '1px solid #e5e7eb',
                    }}
                  >
                    {selectedAppeal.statement}
                  </div>
                </div>

                {/* Feedback Form */}
                <div style={{ backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Your Feedback</h3>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Feedback on the Appeal *
                    </label>
                    <textarea
                      value={feedbackForm.feedback}
                      onChange={(e) => setFeedbackForm({ feedback: e.target.value })}
                      placeholder="Provide your feedback and perspective on this appeal..."
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        fontFamily: 'inherit',
                        minHeight: '120px',
                      }}
                    />
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '2rem',
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  onClick={handleCloseModals}
                  style={{
                    padding: '0.75rem 1.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitFeedback}
                  disabled={provideFeedback.isPending}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: provideFeedback.isPending ? 'not-allowed' : 'pointer',
                    opacity: provideFeedback.isPending ? 0.6 : 1,
                  }}
                >
                  {provideFeedback.isPending ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Agreement Modal */}
        {showAgreementModal && selectedAppeal && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
            onClick={handleCloseModals}
          >
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '90%',
                maxWidth: '700px',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: '2rem', borderBottom: '1px solid #e5e7eb' }}>
                <h2>Review Dean's Decision</h2>
                <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
                  Appeal from {selectedAppeal.submittedBy?.firstName} {selectedAppeal.submittedBy?.lastName}
                </p>
              </div>

              <div style={{ padding: '2rem' }}>
                {/* Dean's Decision */}
                <div style={{ marginBottom: '2rem', backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Dean's Decision</h3>
                  <div style={{ backgroundColor: 'white', padding: '1rem', borderRadius: '4px', border: '1px solid #e5e7eb' }}>
                    <div style={{ marginBottom: '1rem' }}>
                      <strong>Action:</strong> {selectedAppeal.deanAction === 'uphold' ? 'Uphold Original' :
                                                selectedAppeal.deanAction === 'overturn' ? 'Overturn' : 'Modify'} Decision
                    </div>
                    {selectedAppeal.finalDecisionJustification && (
                      <div>
                        <strong>Justification:</strong>
                        <p style={{ marginTop: '0.5rem', lineHeight: '1.6' }}>
                          {selectedAppeal.finalDecisionJustification}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Agreement Form */}
                <div style={{ backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Your Agreement</h3>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '500' }}>
                      Do you agree with the Dean's decision? *
                    </label>
                    <div style={{ display: 'flex', gap: '2rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="agreement"
                          checked={agreementForm.agreed === true}
                          onChange={() => setAgreementForm({ ...agreementForm, agreed: true })}
                          style={{ marginRight: '0.5rem' }}
                        />
                        <span>Yes, I agree</span>
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                          type="radio"
                          name="agreement"
                          checked={agreementForm.agreed === false}
                          onChange={() => setAgreementForm({ ...agreementForm, agreed: false })}
                          style={{ marginRight: '0.5rem' }}
                        />
                        <span>No, I disagree</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Comments (Optional)
                    </label>
                    <textarea
                      value={agreementForm.comments}
                      onChange={(e) => setAgreementForm({ ...agreementForm, comments: e.target.value })}
                      placeholder="Provide any additional comments..."
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #d1d5db',
                        borderRadius: '4px',
                        fontFamily: 'inherit',
                        minHeight: '80px',
                      }}
                    />
                  </div>
                </div>
              </div>

              <div
                style={{
                  padding: '2rem',
                  borderTop: '1px solid #e5e7eb',
                  display: 'flex',
                  gap: '1rem',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  onClick={handleCloseModals}
                  style={{
                    padding: '0.75rem 1.5rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitAgreement}
                  disabled={provideAgreement.isPending}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#059669',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: provideAgreement.isPending ? 'not-allowed' : 'pointer',
                    opacity: provideAgreement.isPending ? 0.6 : 1,
                  }}
                >
                  {provideAgreement.isPending ? 'Submitting...' : 'Submit Agreement'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};