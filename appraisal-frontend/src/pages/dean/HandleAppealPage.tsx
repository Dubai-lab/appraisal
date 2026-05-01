/**
 * Dean Handle Appeals Page
 * Page for Dean to review and decide on employee appeals
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useDeanAppeals, useAppealDetail, useMakeDeanDecision } from '../../hooks/useAppeals';
import styles from './dean.module.css';


export const HandleAppealPage = () => {
  const [activeTab, setActiveTab] = useState<'pending-decision' | 'pending-agreement' | 'finalized'>('pending-decision');
  const [page, setPage] = useState(1);
  const [selectedAppealId, setSelectedAppealId] = useState<string | undefined>();
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decisionForm, setDecisionForm] = useState<{
    decision: string;
    action: 'uphold' | 'overturn' | 'modify';
    newRating?: number;
    newRecommendation?: string;
    finalJustification: string;
  }>({
    decision: '',
    action: 'uphold',
    finalJustification: '',
  });

  const itemsPerPage = 25;
  const statusFilter = activeTab === 'pending-decision' ? 'pending-dean-decision' :
                      activeTab === 'pending-agreement' ? 'pending-hod-agreement' : 'finalized';

  const { data: appealsData, isLoading } = useDeanAppeals({
    skip: (page - 1) * itemsPerPage,
    take: itemsPerPage,
    status: statusFilter,
  });

  const { data: selectedAppeal } = useAppealDetail(selectedAppealId);
  const makeDeanDecision = useMakeDeanDecision();

  // Type the appeals data properly
  const appeals = (appealsData?.data || []) as Array<Record<string, unknown>>;
  const totalAppeals = appealsData?.total || 0;
  const totalPages = Math.ceil(totalAppeals / itemsPerPage);

  const handleOpenDecision = (appealId: string) => {
    setSelectedAppealId(appealId);
    setShowDecisionModal(true);
    setDecisionForm({
      decision: '',
      action: 'uphold',
      finalJustification: '',
    });
  };

  const handleCloseDecision = () => {
    setShowDecisionModal(false);
    setSelectedAppealId(undefined);
  };

  const handleSubmitDecision = async () => {
    if (!selectedAppealId || !decisionForm.finalJustification.trim()) {
      alert('Please provide justification for your decision');
      return;
    }

    if ((decisionForm.action === 'overturn' || decisionForm.action === 'modify')) {
      if (!decisionForm.newRating || !decisionForm.newRecommendation) {
        alert('Please provide new rating and recommendation');
        return;
      }
    }

    try {
      await makeDeanDecision.mutateAsync({
        appealId: selectedAppealId,
        decision: decisionForm.finalJustification,
        action: decisionForm.action,
        newRating: decisionForm.newRating,
        newRecommendation: decisionForm.newRecommendation,
        finalJustification: decisionForm.finalJustification,
      });
      handleCloseDecision();
    } catch (error) {
      console.error('Error submitting decision:', error);
    }
  };

  const getStatusBadgeColor = (status: unknown): { bg: string; text: string } => {
    const statusStr = String(status);
    switch (statusStr) {
      case 'pending':
        return { bg: '#fef3c7', text: '#b45309' };
      case 'under-review':
        return { bg: '#dbeafe', text: '#0369a1' };
      case 'approved':
      case 'overturned':
        return { bg: '#dcfce7', text: '#166534' };
      case 'rejected':
        return { bg: '#fee2e2', text: '#991b1b' };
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
          <h1>Handle Appeals</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Review and decide on employee appeals regarding their evaluations
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb' }}>
          <button
            onClick={() => {
              setActiveTab('pending-decision');
              setPage(1);
            }}
            style={{
              padding: '1rem 1.5rem',
              backgroundColor: activeTab === 'pending-decision' ? 'white' : 'transparent',
              borderBottom: activeTab === 'pending-decision' ? '2px solid #3b82f6' : 'none',
              color: activeTab === 'pending-decision' ? '#3b82f6' : '#6b7280',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Pending My Decision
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
            Pending HOD Agreement
          </button>
          <button
            onClick={() => {
              setActiveTab('finalized');
              setPage(1);
            }}
            style={{
              padding: '1rem 1.5rem',
              backgroundColor: activeTab === 'finalized' ? 'white' : 'transparent',
              borderBottom: activeTab === 'finalized' ? '2px solid #3b82f6' : 'none',
              color: activeTab === 'finalized' ? '#3b82f6' : '#6b7280',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Finalized Appeals
          </button>
        </div>

        {/* Appeals Table */}
        <Card>
          <CardHeader>
            <h3>
              {activeTab === 'pending-decision' ? 'Pending My Decision' :
               activeTab === 'pending-agreement' ? 'Pending HOD Agreement' :
               'Finalized'} Appeals ({totalAppeals} total)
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
                          Department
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
                        const employee = managerReview?.employee as Record<string, unknown> | undefined;
                        const department = employee?.department as Record<string, unknown> | undefined;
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
                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                              {String(department?.name || '-')}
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
                                {String(appealStatus)}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              {activeTab === 'pending-decision' && appealStatus === 'pending-dean-decision' && (
                                <button
                                  onClick={() => handleOpenDecision(appealId)}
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
                                  Make Decision
                                </button>
                              )}
                              {activeTab === 'pending-agreement' && appealStatus === 'pending-hod-agreement' && (
                                <span style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                                  Waiting for HOD
                                </span>
                              )}
                              {activeTab === 'finalized' && (
                                <span style={{ color: '#059669', fontSize: '0.9rem', fontWeight: '500' }}>
                                  ✓ Finalized
                                </span>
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
                No {activeTab === 'pending-decision' || activeTab === 'pending-agreement' ? 'pending' : 'finalized'} appeals found
              </p>
            )}
          </CardBody>
        </Card>

        {/* Decision Modal */}
        {showDecisionModal && selectedAppeal && (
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
            onClick={handleCloseDecision}
          >
            <div
              style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                width: '90%',
                maxWidth: '800px',
                maxHeight: '90vh',
                overflowY: 'auto',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ padding: '2rem', borderBottom: '1px solid #e5e7eb' }}>
                <h2>
                  Appeal Decision - {selectedAppeal.submittedBy?.firstName}{' '}
                  {selectedAppeal.submittedBy?.lastName}
                </h2>
              </div>

              <div style={{ padding: '2rem' }}>
                {/* Original Review */}
                <div style={{ marginBottom: '2rem', backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Original Manager Review</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Rating</div>
                      <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3b82f6' }}>
                        {selectedAppeal.managerReview?.rating}/5
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Recommendation</div>
                      <div style={{ fontSize: '1rem', fontWeight: '500' }}>
                        {selectedAppeal.managerReview?.recommendation}
                      </div>
                    </div>
                  </div>
                </div>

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

                {/* Decision Form */}
                <div style={{ backgroundColor: '#f3f4f6', padding: '1rem', borderRadius: '6px' }}>
                  <h3 style={{ marginBottom: '1rem' }}>Your Decision</h3>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '500' }}>
                      Action *
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                      {(
                        [
                          { value: 'uphold', label: 'Uphold Original Decision', desc: 'Keep manager\'s review as is' },
                          { value: 'overturn', label: 'Overturn Decision', desc: 'Change rating/recommendation' },
                          { value: 'modify', label: 'Modify Decision', desc: 'Adjust rating or recommendation' },
                        ] as const
                      ).map((option) => (
                        <label
                          key={option.value}
                          style={{
                            padding: '1rem',
                            border: decisionForm.action === option.value ? '2px solid #3b82f6' : '1px solid #d1d5db',
                            borderRadius: '6px',
                            backgroundColor: decisionForm.action === option.value ? '#eff6ff' : 'white',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="action"
                            value={option.value}
                            checked={decisionForm.action === option.value}
                            onChange={(e) =>
                              setDecisionForm({
                                ...decisionForm,
                                action: e.target.value as 'uphold' | 'overturn' | 'modify',
                              })
                            }
                            style={{ marginRight: '0.5rem' }}
                          />
                          <div style={{ fontWeight: '500' }}>{option.label}</div>
                          <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{option.desc}</div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {(decisionForm.action === 'overturn' || decisionForm.action === 'modify') && (
                    <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'white', borderRadius: '4px', border: '1px solid #dbeafe' }}>
                      <h4 style={{ marginBottom: '1rem', color: '#0369a1' }}>New Rating & Recommendation</h4>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                            New Rating *
                          </label>
                          <select
                            value={decisionForm.newRating || ''}
                            onChange={(e) =>
                              setDecisionForm({
                                ...decisionForm,
                                newRating: e.target.value ? parseInt(e.target.value) : undefined,
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '0.75rem',
                              border: '1px solid #d1d5db',
                              borderRadius: '4px',
                            }}
                          >
                            <option value="">Select rating</option>
                            <option value="1">1 - Needs Improvement</option>
                            <option value="2">2 - Below Expectations</option>
                            <option value="3">3 - Meets Expectations</option>
                            <option value="4">4 - Exceeds Expectations</option>
                            <option value="5">5 - Outstanding</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                            New Recommendation *
                          </label>
                          <select
                            value={decisionForm.newRecommendation || ''}
                            onChange={(e) =>
                              setDecisionForm({
                                ...decisionForm,
                                newRecommendation: (e.target.value || undefined) as 'promote' | 'retain' | 'train' | 'PIP' | 'dismiss' | undefined,
                              })
                            }
                            style={{
                              width: '100%',
                              padding: '0.75rem',
                              border: '1px solid #d1d5db',
                              borderRadius: '4px',
                            }}
                          >
                            <option value="">Select recommendation</option>
                            <option value="promote">Promote</option>
                            <option value="retain">Retain</option>
                            <option value="train">Training Required</option>
                            <option value="PIP">Performance Improvement Plan</option>
                            <option value="dismiss">Dismiss</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Final Decision Justification *
                    </label>
                    <textarea
                      value={decisionForm.finalJustification}
                      onChange={(e) =>
                        setDecisionForm({ ...decisionForm, finalJustification: e.target.value })
                      }
                      placeholder="Explain your final decision and reasoning"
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
                  onClick={handleCloseDecision}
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
                  onClick={handleSubmitDecision}
                  disabled={makeDeanDecision.isPending}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: makeDeanDecision.isPending ? 'not-allowed' : 'pointer',
                    opacity: makeDeanDecision.isPending ? 0.6 : 1,
                  }}
                >
                  {makeDeanDecision.isPending ? 'Submitting...' : 'Submit Decision'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HandleAppealPage;
