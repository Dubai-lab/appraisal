/**
 * PendingApprovalsPage.tsx
 * Admin page for viewing and approving pending employees
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardBody } from '../../components/ui/Card';
import { useAdmin } from '../../hooks/useAdmin';
import { useNotification } from '../../hooks/useNotification';
import type { Employee } from '../../types/employee.types';
import styles from './admin.module.css';

interface PendingEmployee extends Employee {
  hoursAgo?: number;
}

export const PendingApprovalsPage = () => {
  const { getPendingEmployees, approveEmployee, rejectEmployee, getEmployeeDetails } =
    useAdmin();
  const { addNotification } = useNotification();

  const [pendingEmployees, setPendingEmployees] = useState<PendingEmployee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState<string | null>(null);

  const loadPendingEmployees = async () => {
    setIsLoading(true);
    try {
      const employees = await getPendingEmployees();
      const withTimestamp = employees.map((emp) => ({
        ...emp,
        hoursAgo: Math.floor(
          (new Date().getTime() - new Date(emp.createdAt).getTime()) / 3600000,
        ),
      }));
      setPendingEmployees(withTimestamp);
    } catch (error) {
      console.error('Error loading pending employees:', error);
      addNotification('Failed to load pending employees', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Load pending employees
  useEffect(() => {
    loadPendingEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleViewDetails = async (employeeId: string) => {
    try {
      const details = await getEmployeeDetails(employeeId);
      setSelectedEmployee(details.employee);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error loading employee details:', error);
      addNotification('Failed to load employee details', 'error');
    }
  };

  const handleApprove = async (employeeId: string) => {
    setIsApproving(true);
    try {
      await approveEmployee(employeeId);
      // Remove from pending list
      setPendingEmployees((prev) => prev.filter((emp) => emp.id !== employeeId));
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error approving employee:', error);
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async (employeeId: string) => {
    if (!rejectionReason.trim()) {
      addNotification('Please enter a rejection reason', 'warning');
      return;
    }

    setIsApproving(true);
    try {
      await rejectEmployee(employeeId, rejectionReason);
      // Remove from pending list
      setPendingEmployees((prev) => prev.filter((emp) => emp.id !== employeeId));
      setShowRejectForm(null);
      setRejectionReason('');
      setShowDetailsModal(false);
    } catch (error) {
      console.error('Error rejecting employee:', error);
    } finally {
      setIsApproving(false);
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status.toLowerCase()) {
      case 'pending':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Pending Employee Approvals</h1>
            <p>Review and approve pending employee registrations</p>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>
            {pendingEmployees.length}
          </div>
        </div>

        {/* Pending Employees List */}
        <Card>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading pending employees...</p>
              </div>
            ) : pendingEmployees.length === 0 ? (
              <div className={styles.emptyState}>
                <p>✨ No pending employees! All registrations have been processed.</p>
              </div>
            ) : (
              <div className={styles.employeeApprovalList}>
                {pendingEmployees.map((employee) => (
                  <div key={employee.id} className={styles.approvalCard}>
                    {/* Card Header */}
                    <div className={styles.approvalCardHeader}>
                      <div className={styles.employeeBasicInfo}>
                        <div className={styles.initials}>
                          {employee.firstName[0]}
                          {employee.lastName[0]}
                        </div>
                        <div>
                          <div className={styles.employeeName}>
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className={styles.employeeCode}>{employee.employeeCode}</div>
                        </div>
                      </div>
                      <div className={styles.approvalStatus}>
                        <span
                          className={styles.statusBadge}
                          style={{
                            backgroundColor: `${getStatusColor('pending')}20`,
                            color: getStatusColor('pending'),
                          }}
                        >
                          ⏳ Pending
                        </span>
                      </div>
                    </div>

                    {/* Card Body - Employee Info */}
                    <div className={styles.approvalCardBody}>
                      <div className={styles.infoGrid}>
                        <div className={styles.infoItem}>
                          <label>Email</label>
                          <p>{employee.email}</p>
                        </div>
                        <div className={styles.infoItem}>
                          <label>Job Title</label>
                          <p>{employee.jobTitle || 'N/A'}</p>
                        </div>
                        <div className={styles.infoItem}>
                          <label>Department</label>
                          <p>{employee.department?.name || 'N/A'}</p>
                        </div>
                        <div className={styles.infoItem}>
                          <label>National ID</label>
                          <p>{employee.nationalId || 'N/A'}</p>
                        </div>
                        <div className={styles.infoItem}>
                          <label>Applied</label>
                          <p>
                            {new Date(employee.createdAt).toLocaleDateString()}
                            {employee.hoursAgo !== undefined && employee.hoursAgo > 0 && (
                              <span> ({employee.hoursAgo}h ago)</span>
                            )}
                          </p>
                        </div>
                        <div className={styles.infoItem}>
                          <label>Address</label>
                          <p>{employee.address || 'N/A'}</p>
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className={styles.approvalCardActions}>
                      <button
                        className={`${styles.actionButton} ${styles.detailsButton}`}
                        onClick={() => handleViewDetails(employee.id)}
                      >
                        👁️ View Details
                      </button>
                      <button
                        className={`${styles.actionButton} ${styles.approveButton}`}
                        onClick={() => handleApprove(employee.id)}
                        disabled={isApproving}
                      >
                        ✓ Approve
                      </button>
                      <button
                        className={`${styles.actionButton} ${styles.rejectButton}`}
                        onClick={() => setShowRejectForm(employee.id)}
                        disabled={isApproving}
                      >
                        ✕ Reject
                      </button>
                    </div>

                    {/* Reject Form */}
                    {showRejectForm === employee.id && (
                      <div className={styles.rejectFormContainer}>
                        <textarea
                          placeholder="Enter rejection reason (required)..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          className={styles.rejectReasonInput}
                          rows={3}
                        />
                        <div className={styles.rejectFormActions}>
                          <button
                            className={`${styles.actionButton} ${styles.confirmRejectButton}`}
                            onClick={() => handleReject(employee.id)}
                            disabled={isApproving || !rejectionReason.trim()}
                          >
                            Confirm Reject
                          </button>
                          <button
                            className={`${styles.actionButton} ${styles.cancelButton}`}
                            onClick={() => {
                              setShowRejectForm(null);
                              setRejectionReason('');
                            }}
                            disabled={isApproving}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        {/* Details Modal */}
        {showDetailsModal && selectedEmployee && (
          <div className={styles.modalOverlay} onClick={() => setShowDetailsModal(false)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>Employee Details</h2>
                <button
                  className={styles.closeButton}
                  onClick={() => setShowDetailsModal(false)}
                >
                  ✕
                </button>
              </div>

              <div className={styles.modalBody}>
                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>First Name</span>
                    <span className={styles.detailValue}>{selectedEmployee.firstName}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Last Name</span>
                    <span className={styles.detailValue}>{selectedEmployee.lastName}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Email</span>
                    <span className={styles.detailValue}>{selectedEmployee.email}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Employee Code</span>
                    <span className={styles.detailValue}>{selectedEmployee.employeeCode}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>National ID</span>
                    <span className={styles.detailValue}>{selectedEmployee.nationalId || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Date of Birth</span>
                    <span className={styles.detailValue}>
                      {selectedEmployee.dateOfBirth
                        ? new Date(selectedEmployee.dateOfBirth).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Job Title</span>
                    <span className={styles.detailValue}>{selectedEmployee.jobTitle || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Department</span>
                    <span className={styles.detailValue}>
                      {selectedEmployee.department?.name || 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Employment Type</span>
                    <span className={styles.detailValue}>{selectedEmployee.employmentType || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Address</span>
                    <span className={styles.detailValue}>{selectedEmployee.address || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Date of Hire</span>
                    <span className={styles.detailValue}>
                      {selectedEmployee.dateOfHire
                        ? new Date(selectedEmployee.dateOfHire).toLocaleDateString()
                        : 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Applied Date</span>
                    <span className={styles.detailValue}>
                      {new Date(selectedEmployee.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  className={`${styles.actionButton} ${styles.approveButton}`}
                  onClick={() => handleApprove(selectedEmployee.id)}
                  disabled={isApproving}
                >
                  ✓ Approve Employee
                </button>
                {!showRejectForm || showRejectForm !== selectedEmployee.id ? (
                  <button
                    className={`${styles.actionButton} ${styles.rejectButton}`}
                    onClick={() => setShowRejectForm(selectedEmployee.id)}
                    disabled={isApproving}
                  >
                    ✕ Reject Employee
                  </button>
                ) : (
                  <div style={{ flex: 1 }}>
                    <textarea
                      placeholder="Enter rejection reason (required)..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className={styles.rejectReasonInput}
                      rows={2}
                      style={{ width: '100%' }}
                    />
                    <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem' }}>
                      <button
                        className={`${styles.actionButton} ${styles.confirmRejectButton}`}
                        onClick={() => handleReject(selectedEmployee.id)}
                        disabled={isApproving || !rejectionReason.trim()}
                      >
                        Confirm
                      </button>
                      <button
                        className={`${styles.actionButton} ${styles.cancelButton}`}
                        onClick={() => {
                          setShowRejectForm(null);
                          setRejectionReason('');
                        }}
                        disabled={isApproving}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
                <button
                  className={`${styles.actionButton} ${styles.cancelButton}`}
                  onClick={() => setShowDetailsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
