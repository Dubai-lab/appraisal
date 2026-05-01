/**
 * EmployeeDetailPage.tsx
 * HR page for viewing employee details and managing documents
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useHR } from '../../hooks/useHR';
import { useNotification } from '../../hooks/useNotification';
import { useNavigate, useParams } from 'react-router-dom';
import type { Employee } from '../../types/employee.types';
import { useGetAttachments, useDownloadAttachment, useDeleteAttachment } from '../../api/hooks/useAttachmentsApi';
import styles from './hr.module.css';

export const EmployeeDetailPage = () => {
  const navigate = useNavigate();
  const { id: employeeId } = useParams<{ id: string }>();
  const { getEmployeeDetails } = useHR();
  const { addNotification } = useNotification();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch attachments for this employee
  const { data: attachments = [], isLoading: attachmentsLoading } = useGetAttachments('employee', employeeId || '');
  const downloadAttachment = useDownloadAttachment();
  const deleteAttachment = useDeleteAttachment();

  useEffect(() => {
    let isMounted = true;

    const loadEmployee = async () => {
      if (!employeeId) {
        console.error('No employeeId provided');
        if (isMounted) {
          addNotification('Invalid employee ID', 'error');
          navigate('/hr/employees');
        }
        return;
      }

      try {
        if (isMounted) setIsLoading(true);
        console.log('Loading employee details for ID:', employeeId);

        // Add timeout to prevent infinite loading
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Request timeout')), 10000)
        );

        const emp = await Promise.race([
          getEmployeeDetails(employeeId),
          timeoutPromise
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ]) as any;

        console.log('Employee loaded:', emp);
        if (isMounted) setEmployee(emp);
      } catch (error) {
        console.error('Error loading employee:', error);
        const errorMessage = error instanceof Error ? error.message : 'Failed to load employee details';
        if (isMounted) {
          addNotification(errorMessage, 'error');
          navigate('/hr/employees');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadEmployee();

    return () => {
      isMounted = false;
    };
  }, [employeeId]); // Only depend on employeeId to prevent infinite loops

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.loadingState}>
            <p>Loading employee details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!employee) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <div className={styles.emptyState}>
            <p>Employee not found</p>
            <button className={styles.primaryButton} onClick={() => navigate('/hr/employees')}>
              Back to Directory
            </button>
          </div>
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
            <h1>{employee.firstName} {employee.lastName}</h1>
            <p>Employee Code: {employee.employeeCode}</p>
          </div>
          <button className={styles.primaryButton} onClick={() => navigate('/hr/employees')}>
            ← Back to Directory
          </button>
        </div>

        {/* Employee Info */}
        <div className={styles.statsGrid}>
          <Card>
            <CardHeader>
              <h2>Basic Information</h2>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <strong>Email:</strong> {employee.email}
                </div>
                <div>
                  <strong>Department:</strong> {employee.department?.name || 'N/A'}
                </div>
                <div>
                  <strong>Job Title:</strong> {employee.jobTitle || 'N/A'}
                </div>
                <div>
                  <strong>Status:</strong> {employee.approvalStatus}
                </div>
                <div>
                  <strong>Created:</strong> {new Date(employee.createdAt).toLocaleDateString()}
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2>Actions</h2>
            </CardHeader>
            <CardBody className={styles.quickActionsBody}>
              <button
                className={`${styles.actionButton} ${styles.actionButtonPrimary}`}
                onClick={() => navigate(`/hr/employees/${employee.id}/upload-documents`)}
              >
                📂 Upload Documents
              </button>
            </CardBody>
          </Card>
        </div>

        {/* Uploaded Documents Section */}
        <Card>
          <CardHeader>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>📄 Uploaded Documents</h2>
              <button
                className={`${styles.actionButton} ${styles.actionButtonPrimary}`}
                onClick={() => navigate(`/hr/employees/${employee.id}/upload-documents`)}
                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
              >
                + Add Documents
              </button>
            </div>
          </CardHeader>
          <CardBody>
            {attachmentsLoading ? (
              <p style={{ color: '#6b7280' }}>Loading documents...</p>
            ) : attachments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
                <p style={{ fontSize: '1rem', marginBottom: '1rem' }}>No documents uploaded yet</p>
                <button
                  className={`${styles.actionButton} ${styles.actionButtonPrimary}`}
                  onClick={() => navigate(`/hr/employees/${employee.id}/upload-documents`)}
                >
                  Upload Documents
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {attachments.map((attachment) => (
                  <div
                    key={attachment.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem',
                      backgroundColor: '#f9fafb',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>📄</span>
                        <div>
                          <button
                            onClick={() => downloadAttachment(attachment.id, attachment.fileName)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#3b82f6',
                              cursor: 'pointer',
                              textDecoration: 'underline',
                              fontSize: '0.95rem',
                              fontWeight: '500',
                              padding: 0,
                            }}
                          >
                            {attachment.fileName}
                          </button>
                          <div style={{ fontSize: '0.85rem', color: '#6b7280', marginTop: '0.25rem' }}>
                            Uploaded by {attachment.uploadedBy?.firstName} {attachment.uploadedBy?.lastName} on{' '}
                            {new Date(attachment.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteAttachment.mutate(attachment.id)}
                      disabled={deleteAttachment.isPending}
                      style={{
                        padding: '0.5rem 1rem',
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: '1px solid #fecaca',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '500',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#fecaca';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#fee2e2';
                      }}
                    >
                      {deleteAttachment.isPending ? 'Deleting...' : '🗑️ Delete'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};