/**
 * Dean Approve Recommendations Page
 * Page for Dean to approve/reject major HR actions (promotions, PIPs, dismissals)
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { usePendingApprovals, useApprovalDetail, useDecideApproval } from '../../hooks/useDean';
import styles from './dean.module.css';

type ApprovalStatus = 'pending' | 'approved' | 'rejected';

interface ApprovalDecision {
  status: 'approved' | 'rejected';
  approvalNotes?: string;
  rejectionReason?: string;
}

export const ApproveRecommendationsPage = () => {
  const [activeTab, setActiveTab] = useState<ApprovalStatus>('pending');
  const [actionFilter, setActionFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [selectedApprovalId, setSelectedApprovalId] = useState<string | undefined>();
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decisionForm, setDecisionForm] = useState<ApprovalDecision>({
    status: 'approved',
  });

  const itemsPerPage = 25;
  const { data: approvalsData, isLoading } = usePendingApprovals({
    skip: (page - 1) * itemsPerPage,
    take: itemsPerPage,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    actionType: (actionFilter || undefined) as any,
  });

  const { data: selectedApproval } = useApprovalDetail(selectedApprovalId);
  const decideApproval = useDecideApproval();

  const approvals = approvalsData?.data || [];
  const totalApprovals = approvalsData?.total || 0;
  const totalPages = Math.ceil(totalApprovals / itemsPerPage);

  const handleOpenDecision = (approvalId: string) => {
    setSelectedApprovalId(approvalId);
    setShowDecisionModal(true);
    setDecisionForm({
      status: 'approved',
    });
  };

  const handleCloseDecision = () => {
    setShowDecisionModal(false);
    setSelectedApprovalId(undefined);
  };

  const handleSubmitDecision = async () => {
    if (!selectedApprovalId) return;

    if (decisionForm.status === 'rejected' && !decisionForm.rejectionReason?.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    try {
      await decideApproval.mutateAsync({
        approvalId: selectedApprovalId,
        ...decisionForm,
      });
      handleCloseDecision();
    } catch (error) {
      console.error('Error submitting decision:', error);
    }
  };

  const getActionTypeColor = (actionType: string) => {
    switch (actionType) {
      case 'promote':
        return { bg: '#dcfce7', text: '#166534' };
      case 'PIP':
        return { bg: '#fee2e2', text: '#991b1b' };
      case 'dismiss':
        return { bg: '#f3e8ff', text: '#6b21a8' };
      case 'transfer':
        return { bg: '#e0e7ff', text: '#3730a3' };
      default:
        return { bg: '#f3f4f6', text: '#374151' };
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'pending':
        return { bg: '#fef3c7', text: '#b45309' };
      case 'approved':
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
          <h1>Approve Recommendations</h1>
          <Card>
            <CardBody>
              <p>Loading approvals...</p>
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
          <h1>Approve Recommendations</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Review and authorize major HR actions: promotions, performance plans, and dismissals
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb', flexWrap: 'wrap' }}>
          {(['pending', 'approved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => {
                setActiveTab(status);
                setPage(1);
              }}
              style={{
                padding: '1rem 1.5rem',
                backgroundColor: activeTab === status ? 'white' : 'transparent',
                borderBottom: activeTab === status ? '2px solid #3b82f6' : 'none',
                color: activeTab === status ? '#3b82f6' : '#6b7280',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
                textTransform: 'capitalize',
              }}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Filters */}
        <Card style={{ marginBottom: '2rem' }}>
          <CardHeader>
            <h3>Filters</h3>
          </CardHeader>
          <CardBody>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                Action Type
              </label>
              <select
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setPage(1);
                }}
                style={{
                  width: '100%',
                  maxWidth: '300px',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '4px',
                }}
              >
                <option value="">All Action Types</option>
                <option value="promote">Promotion</option>
                <option value="PIP">Performance Improvement Plan</option>
                <option value="dismiss">Dismissal</option>
                <option value="transfer">Transfer</option>
              </select>
            </div>
          </CardBody>
        </Card>

        {/* Approvals Table */}
        <Card>
          <CardHeader>
            <h3>
              {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Approvals ({totalApprovals} total)
            </h3>
          </CardHeader>
          <CardBody>
            {approvals.length > 0 ? (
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
                          Action Type
                        </th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                          Manager Rating
                        </th>
                        <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                          Recommendation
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
                      {approvals.map((approval: Record<string, unknown>) => {
                        const approvalId = approval.id as React.Key;
                        const actionType = String(approval.actionType || '');
                        const status = String(approval.status || '');
                        const actionTypeColor = getActionTypeColor(actionType);
                        const statusColor = getStatusBadgeColor(status);
                        
                        const managerReview = approval.managerReview as Record<string, unknown> | undefined;
                        const employee = (managerReview?.employee as Record<string, unknown>) || {};
                        const department = (employee.department as Record<string, unknown>) || {};
                        const firstName = String(employee.firstName || '');
                        const lastName = String(employee.lastName || '');
                        const employeeCode = String(employee.employeeCode || '');
                        const departmentName = String(department.name || '-');
                        
                        return (
                          <tr key={approvalId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                            <td style={{ padding: '1rem' }}>
                              <div>
                                <div style={{ fontWeight: '500' }}>
                                  {firstName} {lastName}
                                </div>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                                  {employeeCode}
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                              {departmentName}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <span
                                style={{
                                  backgroundColor: actionTypeColor.bg,
                                  color: actionTypeColor.text,
                                  padding: '0.25rem 0.75rem',
                                  borderRadius: '4px',
                                  fontSize: '0.9rem',
                                  fontWeight: '500',
                                  textTransform: 'uppercase',
                                }}
                              >
                                {actionType}
                              </span>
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
                                {String((managerReview?.rating as number) || 0)}/5
                              </span>
                            </td>
                            <td style={{ padding: '1rem', color: '#6b7280' }}>
                              {String(managerReview?.recommendation || '')}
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
                                {status}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              {status === 'pending' && (
                                <button
                                  onClick={() => handleOpenDecision(String(approval.id))}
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
                                  Decide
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
                No {activeTab} approvals found
              </p>
            )}
          </CardBody>
        </Card>

        {/* Decision Modal */}
        {showDecisionModal && selectedApproval && (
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
                  Approval Decision -{' '}
                  {selectedApproval.managerReview?.employee?.firstName}{' '}
                  {selectedApproval.managerReview?.employee?.lastName}
                </h2>
                <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
                  {selectedApproval.actionType.toUpperCase()} - Action Type
                </p>
              </div>

              <div style={{ padding: '2rem' }}>
                {/* Employee & Review Details */}
                <div
                  style={{
                    marginBottom: '2rem',
                    backgroundColor: '#f9fafb',
                    padding: '1rem',
                    borderRadius: '6px',
                  }}
                >
                  <h3 style={{ marginBottom: '1rem' }}>Employee & Review Details</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Employee</div>
                      <div style={{ fontSize: '1rem', fontWeight: '500' }}>
                        {selectedApproval.managerReview?.employee?.firstName}{' '}
                        {selectedApproval.managerReview?.employee?.lastName}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                        {selectedApproval.managerReview?.employee?.employeeCode}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Department</div>
                      <div style={{ fontSize: '1rem', fontWeight: '500' }}>
                        {selectedApproval.managerReview?.employee?.department?.name}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Rating</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#3b82f6' }}>
                        {selectedApproval.managerReview?.rating}/5
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>Recommendation</div>
                      <div style={{ fontSize: '1rem', fontWeight: '500' }}>
                        {selectedApproval.managerReview?.recommendation}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Manager Comments */}
                <div
                  style={{
                    marginBottom: '2rem',
                    backgroundColor: '#f9fafb',
                    padding: '1rem',
                    borderRadius: '6px',
                  }}
                >
                  <h3 style={{ marginBottom: '1rem' }}>Manager Comments</h3>
                  <div
                    style={{
                      backgroundColor: 'white',
                      padding: '1rem',
                      borderRadius: '4px',
                      lineHeight: '1.6',
                      border: '1px solid #e5e7eb',
                    }}
                  >
                    {selectedApproval.managerReview?.comments}
                  </div>
                </div>

                {/* Decision Form */}
                <div
                  style={{
                    backgroundColor: '#f3f4f6',
                    padding: '1rem',
                    borderRadius: '6px',
                  }}
                >
                  <h3 style={{ marginBottom: '1rem' }}>Your Decision</h3>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '500' }}>
                      Approval Decision *
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      {(['approved', 'rejected'] as const).map((decision) => (
                        <label
                          key={decision}
                          style={{
                            padding: '1rem',
                            border:
                              decisionForm.status === decision
                                ? '2px solid #3b82f6'
                                : '1px solid #d1d5db',
                            borderRadius: '6px',
                            backgroundColor:
                              decisionForm.status === decision
                                ? '#eff6ff'
                                : 'white',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="decision"
                            value={decision}
                            checked={decisionForm.status === decision}
                            onChange={(e) =>
                              setDecisionForm({
                                ...decisionForm,
                                status: e.target.value as 'approved' | 'rejected',
                              })
                            }
                            style={{ marginRight: '0.5rem' }}
                          />
                          <div style={{ fontWeight: '500', textTransform: 'capitalize' }}>
                            {decision}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {decisionForm.status === 'approved' ? (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Approval Notes (Optional)
                      </label>
                      <textarea
                        value={decisionForm.approvalNotes || ''}
                        onChange={(e) =>
                          setDecisionForm({ ...decisionForm, approvalNotes: e.target.value })
                        }
                        placeholder="Add any notes for HR (e.g., effective date, conditions)"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          fontFamily: 'inherit',
                          minHeight: '100px',
                        }}
                      />
                    </div>
                  ) : (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                        Rejection Reason *
                      </label>
                      <select
                        value={decisionForm.rejectionReason || ''}
                        onChange={(e) =>
                          setDecisionForm({ ...decisionForm, rejectionReason: e.target.value })
                        }
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          marginBottom: '1rem',
                        }}
                      >
                        <option value="">Select reason</option>
                        <option value="insufficient-evidence">Insufficient evidence</option>
                        <option value="process-error">Process error</option>
                        <option value="additional-review">Additional review needed</option>
                        <option value="budget-pending">Budget approval pending</option>
                        <option value="other">Other</option>
                      </select>
                      <textarea
                        value={decisionForm.rejectionReason || ''}
                        onChange={(e) =>
                          setDecisionForm({ ...decisionForm, rejectionReason: e.target.value })
                        }
                        placeholder="Provide detailed rejection reason"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '4px',
                          fontFamily: 'inherit',
                          minHeight: '100px',
                        }}
                      />
                    </div>
                  )}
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
                  disabled={decideApproval.isPending}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor:
                      decisionForm.status === 'approved' ? '#10b981' : '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: decideApproval.isPending ? 'not-allowed' : 'pointer',
                    opacity: decideApproval.isPending ? 0.6 : 1,
                  }}
                >
                  {decideApproval.isPending
                    ? 'Submitting...'
                    : `${decisionForm.status === 'approved' ? 'Approve' : 'Reject'} Action`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ApproveRecommendationsPage;
