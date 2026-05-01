/**
 * PerformanceReviewsPage.tsx
 * HR page for monitoring employee appraisal workflow progress
 * HR observes the progression of appraisals through employee, HOD, and dean stages
 */

import { useState, useMemo, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useQuery } from '@tanstack/react-query';
import employeesApi from '../../api/endpoints/employees';
import { useAllCycles, useActiveCycle } from '../../api/hooks/useCyclesApi';
import reviewsApi from '../../api/endpoints/reviews';
import styles from './hr.module.css';

interface AppraisalProgress {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  cycle: string;
  cycleId: string;
  stage: 'employee-pending' | 'employee-submitted' | 'hod-pending' | 'hod-completed' | 'dean-pending' | 'dean-completed';
  selfReviewStatus: 'not-started' | 'draft' | 'submitted';
  managerReviewStatus: 'pending' | 'completed';
  deanReviewStatus: 'pending' | 'completed';
  dueDate: string;
  lastUpdated?: string;
}

export const PerformanceReviewsPage = () => {
  const { addNotification } = useNotification();
  useActiveCycle();
  
  // Fetch real data from backend
  const { data: employeesData } = useQuery({
    queryKey: ['employees', 'all'],
    queryFn: () => employeesApi.getAll(),
  });

  const { data: cyclesData } = useAllCycles();

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('');
  const [selectedAppraisal, setSelectedAppraisal] = useState<AppraisalProgress | null>(null);

  // Get active cycle
  const activeCycleData = useMemo(() => {
    const cycles = cyclesData?.items || [];
    return cycles.find((c) => c.status === 'active');
  }, [cyclesData]);

  // Generate appraisal progress from real employee and cycle data
  const appraisals = useMemo<AppraisalProgress[]>(() => {
    const employees = employeesData?.data || [];
    const cycles = cyclesData?.items || [];
    
    if (!employees.length || !cycles.length) return [];

    // Create appraisals: each employee × active cycle
    const activeCycles = cycles.filter((c) => c.status === 'active');
    
    return employees.flatMap((emp) =>
      activeCycles.map((cycle) => {
        const endDate = typeof cycle.endDate === 'string' ? cycle.endDate : cycle.endDate.toISOString();
        
        // Will be updated with actual workflow status from backend
        return {
          id: `${emp.id}-${cycle.id}`,
          employeeId: emp.id,
          employeeName: `${emp.firstName} ${emp.lastName}`,
          department: emp.department?.name || 'N/A',
          cycle: cycle.name,
          cycleId: cycle.id,
          stage: 'employee-pending' as const,
          selfReviewStatus: 'not-started' as const,
          managerReviewStatus: 'pending' as const,
          deanReviewStatus: 'pending' as const,
          dueDate: endDate,
        };
      })
    );
  }, [employeesData, cyclesData]);

  // Fetch appraisal workflow progress for each employee
  const [appraisalsWithProgress, setAppraisalsWithProgress] = useState<AppraisalProgress[]>(appraisals);

  useEffect(() => {
    const fetchAppraisalProgress = async () => {
      if (!activeCycleData || appraisals.length === 0) return;

      const updated = [...appraisals];

      for (let i = 0; i < updated.length; i++) {
        const appraisal = updated[i];
        try {
          // Fetch self review status
          let selfReviewStatus: 'not-started' | 'draft' | 'submitted' = 'not-started';
          try {
            const selfReview = await reviewsApi.getSelfReview(appraisal.employeeId);
            if (selfReview) {
              selfReviewStatus = selfReview.submittedAt ? 'submitted' : 'draft';
            }
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          } catch (err) {
            // Self review doesn't exist, keep as not-started
          }

          // Fetch manager review status
          let managerReviewStatus: 'pending' | 'completed' = 'pending';
          try {
            const managerReviews = await reviewsApi.getManagerReviewsByEmployee(appraisal.employeeId);
            if (managerReviews && managerReviews.length > 0) {
              managerReviewStatus = 'completed';
            }
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          } catch (err) {
            // No manager reviews, keep as pending
          }

          // Fetch dean review status
          let deanReviewStatus: 'pending' | 'completed' = 'pending';
          // Dean review would be checked once manager review is submitted
          if (managerReviewStatus === 'completed') {
            // In a full implementation, you'd check if dean has reviewed
            deanReviewStatus = 'pending'; // Assume pending until dean reviews
          }

          // Determine overall stage
          let stage: AppraisalProgress['stage'];
          if (selfReviewStatus === 'not-started') {
            stage = 'employee-pending';
          } else if (selfReviewStatus === 'draft') {
            stage = 'employee-pending';
          } else if (selfReviewStatus === 'submitted' && managerReviewStatus === 'pending') {
            stage = 'hod-pending';
          } else if (managerReviewStatus === 'completed' && deanReviewStatus === 'pending') {
            stage = 'dean-pending';
          } else {
            stage = 'dean-completed';
          }

          // Update progress based on actual workflow data
          updated[i] = {
            ...appraisal,
            stage,
            selfReviewStatus,
            managerReviewStatus,
            deanReviewStatus,
            lastUpdated: new Date().toISOString(),
          };
        } catch (error) {
          // Keep default values on error
          console.error(`Error fetching progress for employee ${appraisal.employeeId}:`, error);
        }
      }

      setAppraisalsWithProgress(updated);
    };

    // Fetch immediately and set up polling
    fetchAppraisalProgress();
    const interval = setInterval(fetchAppraisalProgress, 30000); // Poll every 30 seconds

    return () => clearInterval(interval);
  }, [appraisals, activeCycleData]);

  const departments = useMemo(
    () => [...new Set(appraisalsWithProgress.map((a) => a.department))],
    [appraisalsWithProgress]
  );

  const filteredAppraisals = useMemo(
    () =>
      appraisalsWithProgress.filter((appraisal) => {
        if (filterStatus !== 'all' && appraisal.stage !== filterStatus) return false;
        if (filterDepartment && appraisal.department !== filterDepartment) return false;
        return true;
      }),
    [appraisalsWithProgress, filterStatus, filterDepartment]
  );

  const getStageColor = (stage: string): string => {
    switch (stage) {
      case 'dean-completed':
        return '#10b981'; // Green - fully complete
      case 'dean-pending':
        return '#8b5cf6'; // Purple - at dean review stage
      case 'hod-pending':
        return '#f59e0b'; // Orange - at HOD review stage
      case 'hod-completed':
        return '#06b6d4'; // Cyan - HOD completed
      case 'employee-submitted':
        return '#3b82f6'; // Blue - employee submitted
      case 'employee-pending':
        return '#ef4444'; // Red - awaiting employee
      default:
        return '#6b7280';
    }
  };

  const getStageLabel = (stage: string): string => {
    switch (stage) {
      case 'dean-completed':
        return 'Dean Completed';
      case 'dean-pending':
        return 'Pending Dean';
      case 'hod-pending':
        return 'Pending HOD';
      case 'hod-completed':
        return 'HOD Completed';
      case 'employee-submitted':
        return 'Employee Submitted';
      case 'employee-pending':
        return 'Awaiting Employee';
      default:
        return stage;
    }
  };

  const getStatusBadge = (status: string): string => {
    switch (status) {
      case 'submitted':
        return '✓';
      case 'completed':
        return '✓';
      case 'draft':
        return '✎';
      case 'pending':
        return '⏳';
      case 'not-started':
        return '-';
      default:
        return '?';
    }
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Appraisal Workflow Monitor</h1>
            <p>Monitor the progress of employee appraisals through the workflow: Employee → HOD → Dean</p>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardBody>
            <div className={styles.filterRow}>
              <div className={styles.formGroup}>
                <label>Workflow Stage</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className={styles.selectInput}
                >
                  <option value="all">All Stages</option>
                  <option value="employee-pending">Awaiting Employee</option>
                  <option value="employee-submitted">Employee Submitted</option>
                  <option value="hod-pending">Pending HOD Review</option>
                  <option value="hod-completed">HOD Completed</option>
                  <option value="dean-pending">Pending Dean Review</option>
                  <option value="dean-completed">Dean Completed</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Department</label>
                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className={styles.selectInput}
                >
                  <option value="">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Appraisals Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
          {filteredAppraisals.map((appraisal) => (
            <Card key={appraisal.id}>
              <CardBody>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.25rem 0', color: '#1f2937', fontSize: '1.1rem' }}>
                      {appraisal.employeeName}
                    </h3>
                    <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>
                      {appraisal.department} • {appraisal.cycle}
                    </p>
                  </div>
                  <span
                    className={styles.statusBadge}
                    style={{
                      backgroundColor: `${getStageColor(appraisal.stage)}20`,
                      color: getStageColor(appraisal.stage),
                    }}
                  >
                    {getStageLabel(appraisal.stage)}
                  </span>
                </div>

                {/* Workflow Progress */}
                <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#f9fafb', borderRadius: '0.375rem' }}>
                  <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', fontWeight: '600', color: '#374151' }}>
                    Workflow Progress
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div>
                      <div style={{ color: '#6b7280' }}>Employee</div>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>
                        {getStatusBadge(appraisal.selfReviewStatus)} {appraisal.selfReviewStatus}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280' }}>HOD Review</div>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>
                        {getStatusBadge(appraisal.managerReviewStatus)} {appraisal.managerReviewStatus}
                      </div>
                    </div>
                    <div>
                      <div style={{ color: '#6b7280' }}>Dean Review</div>
                      <div style={{ fontWeight: '600', color: '#1f2937' }}>
                        {getStatusBadge(appraisal.deanReviewStatus)} {appraisal.deanReviewStatus}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Due Date */}
                <p style={{ margin: '0.5rem 0', fontSize: '0.9rem', color: '#6b7280' }}>
                  📅 Due: {new Date(appraisal.dueDate).toLocaleDateString()}
                </p>

                {/* Action Button */}
                <button
                  className={styles.primaryButton}
                  onClick={() => setSelectedAppraisal(appraisal)}
                  style={{ width: '100%', marginTop: '1rem' }}
                >
                  View Details
                </button>
              </CardBody>
            </Card>
          ))}
        </div>

        {filteredAppraisals.length === 0 && (
          <Card>
            <CardBody>
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6b7280' }}>
                <p style={{ margin: 0 }}>📭 No appraisals found</p>
              </div>
            </CardBody>
          </Card>
        )}

        {/* Selected Appraisal Details Modal */}
        {selectedAppraisal && (
          <div className={styles.modal} onClick={() => setSelectedAppraisal(null)}>
            <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h2>{selectedAppraisal.employeeName} - Workflow Monitoring</h2>
                <button className={styles.modalClose} onClick={() => setSelectedAppraisal(null)}>
                  ✕
                </button>
              </div>
              <div className={styles.modalBody}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ marginBottom: '0.5rem', color: '#1f2937' }}>Employee Information</h3>
                  <p style={{ margin: '0.25rem 0', color: '#6b7280' }}>
                    <strong>Department:</strong> {selectedAppraisal.department}
                  </p>
                  <p style={{ margin: '0.25rem 0', color: '#6b7280' }}>
                    <strong>Appraisal Cycle:</strong> {selectedAppraisal.cycle}
                  </p>
                  <p style={{ margin: '0.25rem 0', color: '#6b7280' }}>
                    <strong>Current Stage:</strong> <span style={{
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      backgroundColor: getStageColor(selectedAppraisal.stage),
                      color: '#fff',
                      borderRadius: '0.25rem',
                      fontSize: '0.85rem',
                      fontWeight: '600',
                      marginLeft: '0.5rem'
                    }}>
                      {getStageLabel(selectedAppraisal.stage)}
                    </span>
                  </p>
                </div>

                <div style={{ 
                  marginBottom: '1.5rem',
                  padding: '1rem',
                  backgroundColor: '#f0f9ff',
                  borderLeft: '4px solid #0ea5e9',
                  borderRadius: '0.375rem'
                }}>
                  <p style={{ margin: 0, fontSize: '0.95rem', color: '#0c4a6e' }}>
                    <strong>Workflow Status:</strong> This appraisal is currently waiting for <strong>{getStageLabel(selectedAppraisal.stage)}</strong> to complete their review.
                  </p>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <h3 style={{ marginBottom: '1rem', color: '#1f2937' }}>Workflow Progression</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ 
                      padding: '1rem',
                      backgroundColor: selectedAppraisal.selfReviewStatus === 'submitted' ? '#f0fdf4' : '#f3f4f6',
                      borderRadius: '0.375rem',
                      border: '1px solid #e5e7eb'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: '600', color: '#1f2937' }}>1. Employee Self-Review</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: selectedAppraisal.selfReviewStatus === 'submitted' ? '#15803d' : '#6b7280' }}>
                          {selectedAppraisal.selfReviewStatus === 'submitted' ? '✓ Completed' : '⧗ Pending'}
                        </span>
                      </div>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#6b7280' }}>
                        Employee submits their self-assessment
                      </p>
                    </div>

                    <div style={{ 
                      padding: '1rem',
                      backgroundColor: selectedAppraisal.managerReviewStatus === 'completed' ? '#f0fdf4' : '#f3f4f6',
                      borderRadius: '0.375rem',
                      border: '1px solid #e5e7eb'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: '600', color: '#1f2937' }}>2. HOD/Manager Review</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: selectedAppraisal.managerReviewStatus === 'completed' ? '#15803d' : '#6b7280' }}>
                          {selectedAppraisal.managerReviewStatus === 'completed' ? '✓ Completed' : '⧗ Pending'}
                        </span>
                      </div>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#6b7280' }}>
                        Head of Department reviews and assesses performance
                      </p>
                    </div>

                    <div style={{ 
                      padding: '1rem',
                      backgroundColor: selectedAppraisal.deanReviewStatus === 'completed' ? '#f0fdf4' : '#f3f4f6',
                      borderRadius: '0.375rem',
                      border: '1px solid #e5e7eb'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <span style={{ fontWeight: '600', color: '#1f2937' }}>3. Dean/Consistency Review</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: selectedAppraisal.deanReviewStatus === 'completed' ? '#15803d' : '#6b7280' }}>
                          {selectedAppraisal.deanReviewStatus === 'completed' ? '✓ Completed' : '⧗ Pending'}
                        </span>
                      </div>
                      <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.85rem', color: '#6b7280' }}>
                        Dean ensures consistency and finalizes ratings
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    className={styles.secondaryButton}
                    onClick={() => {
                      setSelectedAppraisal(null);
                      addNotification('Monitoring details recorded', 'info');
                    }}
                    style={{ flex: 1 }}
                  >
                    Continue Monitoring
                  </button>
                  <button className={styles.secondaryButton} onClick={() => setSelectedAppraisal(null)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
