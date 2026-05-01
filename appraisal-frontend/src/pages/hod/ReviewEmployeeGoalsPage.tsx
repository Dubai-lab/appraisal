/**
 * Review Employee Goals Page
 * HOD reviews and approves employee-submitted personal development goals
 */

import { useState, useMemo } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import {
  usePendingEmployeeGoals,
  useApprovedGoals,
  useRevisionRequestedGoals,
  useReviewEmployeeGoal,
} from '../../hooks/useHod';
import styles from './hod.module.css';
import type { Objective } from '../../types/objective.types';

type TabType = 'pending' | 'approved' | 'revision-requested';

export const ReviewEmployeeGoalsPage = () => {
  const { addNotification } = useNotification();
  const [activeTab, setActiveTab] = useState<TabType>('pending');
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Objective | null>(null);
  const [revisionComment, setRevisionComment] = useState('');
  const [revisionReason, setRevisionReason] = useState('unclear');

  // Fetch data
  const { data: pendingGoalsData, isLoading: pendingLoading, refetch: refetchPending } = usePendingEmployeeGoals();
  const { data: approvedGoalsData, refetch: refetchApproved } = useApprovedGoals();
  const { data: revisionGoalsData, refetch: refetchRevision } = useRevisionRequestedGoals();
  const reviewMutation = useReviewEmployeeGoal();

  const pendingGoals = useMemo(() => pendingGoalsData?.data || [], [pendingGoalsData]);
  const approvedGoals = useMemo(() => approvedGoalsData?.data || [], [approvedGoalsData]);
  const revisionGoals = useMemo(() => revisionGoalsData?.data || [], [revisionGoalsData]);

  const getTabData = () => {
    switch (activeTab) {
      case 'pending':
        return pendingGoals;
      case 'approved':
        return approvedGoals;
      case 'revision-requested':
        return revisionGoals;
      default:
        return [];
    }
  };

  const handleApproveGoal = async (goal: Objective) => {
    try {
      await reviewMutation.mutateAsync({
        objectiveId: goal.id,
        action: 'approve',
      });
      // Refetch all goal lists to update UI
      await Promise.all([refetchPending(), refetchApproved(), refetchRevision()]);
      addNotification(`Goal "${goal.title}" approved!`, 'success');
    } catch {
      addNotification('Failed to approve goal', 'error');
    }
  };

  const handleRequestRevision = (goal: Objective) => {
    setSelectedGoal(goal);
    setRevisionComment('');
    setRevisionReason('unclear');
    setShowRevisionModal(true);
  };

  const handleSubmitRevisionRequest = async () => {
    if (!selectedGoal || !revisionComment.trim()) {
      addNotification('Please provide revision feedback', 'error');
      return;
    }

    try {
      await reviewMutation.mutateAsync({
        objectiveId: selectedGoal.id,
        action: 'request-revision',
        comment: revisionComment,
      });
      setShowRevisionModal(false);
      // Refetch all goal lists to update UI
      await Promise.all([refetchPending(), refetchApproved(), refetchRevision()]);
      addNotification(`Revision request sent for "${selectedGoal.title}"`, 'success');
    } catch {
      addNotification('Failed to send revision request', 'error');
    }
  };

  const tabData = getTabData();

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Review Employee Goals</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Approve or request revisions on employee-submitted development goals
          </p>
        </div>

        {/* Tab Navigation */}
        <Card style={{ marginBottom: '1.5rem' }}>
          <CardBody>
            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.5rem' }}>
              <button
                onClick={() => setActiveTab('pending')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === 'pending' ? '#f5576c' : 'transparent',
                  color: activeTab === 'pending' ? 'white' : '#6b7280',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: activeTab === 'pending' ? '600' : '500',
                  transition: 'all 0.2s',
                }}
              >
                📋 Pending Review ({pendingGoals.length})
              </button>
              <button
                onClick={() => setActiveTab('approved')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === 'approved' ? '#10b981' : 'transparent',
                  color: activeTab === 'approved' ? 'white' : '#6b7280',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: activeTab === 'approved' ? '600' : '500',
                  transition: 'all 0.2s',
                }}
              >
                ✅ Approved ({approvedGoals.length})
              </button>
              <button
                onClick={() => setActiveTab('revision-requested')}
                style={{
                  padding: '0.75rem 1.5rem',
                  border: 'none',
                  background: activeTab === 'revision-requested' ? '#f59e0b' : 'transparent',
                  color: activeTab === 'revision-requested' ? 'white' : '#6b7280',
                  borderRadius: '0.375rem',
                  cursor: 'pointer',
                  fontWeight: activeTab === 'revision-requested' ? '600' : '500',
                  transition: 'all 0.2s',
                }}
              >
                ↩️ Revision Requested ({revisionGoals.length})
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Goals List */}
        <Card>
          <CardHeader>
            <h3>
              {activeTab === 'pending' && 'Pending Goals for Review'}
              {activeTab === 'approved' && 'Approved Goals'}
              {activeTab === 'revision-requested' && 'Revision Requested Goals'}
            </h3>
          </CardHeader>
          <CardBody>
            {pendingLoading ? (
              <p>Loading goals...</p>
            ) : tabData.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {tabData.map((goal: Objective) => (
                  <div
                    key={goal.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      padding: '1rem',
                      backgroundColor: expandedGoalId === goal.id ? '#f9fafb' : '#ffffff',
                      transition: 'all 0.2s',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        setExpandedGoalId(expandedGoalId === goal.id ? null : goal.id)
                      }
                    >
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>
                          {goal.title}
                        </h4>
                        <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                          Target: {goal.targetValue} {goal.unit || ''}
                        </p>
                        {goal.weight && (
                          <p style={{ margin: '0.25rem 0', color: '#6b7280', fontSize: '0.875rem' }}>
                            Weight: {goal.weight}%
                          </p>
                        )}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          gap: '0.5rem',
                          padding: '0.5rem',
                          backgroundColor: '#f3f4f6',
                          borderRadius: '0.375rem',
                          fontSize: '1.25rem',
                        }}
                      >
                        {expandedGoalId === goal.id ? '▲' : '▼'}
                      </div>
                    </div>

                    {/* Expanded View */}
                    {expandedGoalId === goal.id && (
                      <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                        {goal.description && (
                          <div style={{ marginBottom: '1rem' }}>
                            <h5 style={{ margin: '0 0 0.5rem 0', color: '#6b7280' }}>Description</h5>
                            <p style={{ margin: 0, color: '#374151' }}>{goal.description}</p>
                          </div>
                        )}

                        {/* Goal Locking Status - Professional Feature */}
                        {goal.isLocked && (
                          <div
                            style={{
                              marginBottom: '1rem',
                              padding: '0.75rem',
                              backgroundColor: '#fef3c7',
                              border: '1px solid #fcd34d',
                              borderRadius: '0.375rem',
                              color: '#92400e',
                            }}
                          >
                            <p style={{ margin: '0 0 0.25rem 0', fontWeight: '500' }}>
                              🔒 Goal Locked
                            </p>
                            <p style={{ margin: 0, fontSize: '0.875rem' }}>
                              {goal.lockedReason || 'This goal has been approved and is now immutable for evaluation.'}
                            </p>
                            {goal.lockedAt && (
                              <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem' }}>
                                Locked on {new Date(goal.lockedAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        )}

                        {activeTab === 'pending' && (
                          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                            <button
                              onClick={() => handleApproveGoal(goal)}
                              disabled={reviewMutation.isPending}
                              style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#10b981',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.375rem',
                                cursor: 'pointer',
                                fontWeight: '500',
                              }}
                            >
                              ✓ Approve
                            </button>
                            <button
                              onClick={() => handleRequestRevision(goal)}
                              disabled={reviewMutation.isPending}
                              style={{
                                padding: '0.5rem 1rem',
                                backgroundColor: '#f59e0b',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.375rem',
                                cursor: 'pointer',
                                fontWeight: '500',
                              }}
                            >
                              ↩️ Request Revision
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#6b7280' }}>
                {activeTab === 'pending'
                  ? 'No goals pending review'
                  : activeTab === 'approved'
                  ? 'No approved goals'
                  : 'No revision requests'}
              </p>
            )}
          </CardBody>
        </Card>

        {/* Revision Modal */}
        {showRevisionModal && selectedGoal && (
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
            onClick={() => setShowRevisionModal(false)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              <Card style={{ width: '90%', maxWidth: '500px' }}>
                <CardHeader>
                  <h3 style={{ margin: 0 }}>Request Revision</h3>
                </CardHeader>
                <CardBody>
                  <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
                    Goal: <strong>{selectedGoal.title}</strong>
                  </p>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Reason for Revision
                    </label>
                    <select
                      value={revisionReason}
                      onChange={(e) => setRevisionReason(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                      }}
                    >
                      <option value="unclear">Unclear or Vague</option>
                      <option value="unrealistic">Unrealistic Target</option>
                      <option value="misaligned">Misaligned with Department</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                      Feedback / Comments
                    </label>
                    <textarea
                      value={revisionComment}
                      onChange={(e) => setRevisionComment(e.target.value)}
                      placeholder="Provide specific feedback to help the employee improve their goal..."
                      style={{
                        width: '100%',
                        minHeight: '100px',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        border: '1px solid #d1d5db',
                        fontFamily: 'inherit',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setShowRevisionModal(false)}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#f3f4f6',
                        color: '#1f2937',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitRevisionRequest}
                      disabled={reviewMutation.isPending}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#f59e0b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontWeight: '500',
                      }}
                    >
                      {reviewMutation.isPending ? 'Sending...' : 'Send Revision Request'}
                    </button>
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ReviewEmployeeGoalsPage;
