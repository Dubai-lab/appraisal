/**
 * EmployeeDashboard.tsx
 * Employee role dashboard with personal appraisal information
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import { routeConfig } from '../../routes/routeConfig';
import { useAuth } from '../../hooks/useAuth';
import { useCyclesByDepartment } from '../../api/hooks/useCyclesApi';
import { useSelfReview, useManagerReviewsForEmployee } from '../../api/hooks/useReviewApi';
import { useObjectivesForActiveCycle } from '../../api/hooks/useObjectivesApi';
import { useEmployeeAppeals } from '../../hooks/useAppeals';
// import { useKpis } from '../../api/hooks/useKpisApi';
// import { useNotification } from '../../hooks/useNotification';
import styles from '../dashboard/dashboard.module.css';

export const EmployeeDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  // const { addNotification } = useNotification();

  // Get employee's department from user data
  const employeeId = user?.employee?.id;
  const departmentId = user?.employee?.department?.id;
  const { data: cycles } = useCyclesByDepartment(departmentId || '');
  const { data: selfReview, error: reviewError } = useSelfReview(employeeId || '');
  const { data: objectives } = useObjectivesForActiveCycle(employeeId || '');
  const { data: managerReviews } = useManagerReviewsForEmployee(employeeId || '');
  const { data: appealsData } = useEmployeeAppeals({ skip: 0, take: 50 });
  // const { data: kpisData } = useKpis({ skip: 0, take: 5 });

  // Handle review fetch error
  React.useEffect(() => {
    if (reviewError) {
      // Silently handle - reviews may not exist yet (404 is normal)
      console.debug('Review not yet submitted');
    }
  }, [reviewError]);

  const activeCycle = cycles && cycles.length > 0 ? cycles[0] : null;
  const appeals = appealsData?.data || [];
  const latestAppeal = appeals.length > 0 ? appeals[0] : null;

  // Calculate self-assessment status
  // Show "Draft" if review exists but is not submitted, "Submitted" if submitted
  const selfAssessmentStatus = selfReview 
    ? (selfReview.status === 'draft' ? 'Draft (Not Submitted)' : 'Submitted')
    : 'Pending';
  const selfAssessmentDue = activeCycle?.selfReviewDeadline 
    ? new Date(activeCycle.selfReviewDeadline).toLocaleDateString()
    : 'N/A';

  // Calculate performance score from manager reviews
  const managerReviewsArray = Array.isArray(managerReviews) ? managerReviews : [];
  const averageScore = managerReviewsArray.length > 0
    ? (managerReviewsArray.reduce((sum, review) => sum + (review.rating || 0), 0) / managerReviewsArray.length).toFixed(1)
    : null;

  // Determine if appraisal is finalized (appeals are done or no appeal was submitted)
  // Only consider finalized if: no appeal exists OR appeal is finalized/overturned
  const isAppraisalFinalized = !latestAppeal || 
    (latestAppeal.status === 'finalized' || latestAppeal.status === 'overturned');
  
  // Determine if appeals are pending (any status other than finalized/overturned)
  const isAppealPending = latestAppeal && 
    (latestAppeal.status === 'pending-hod-feedback' || 
     latestAppeal.status === 'pending-dean-decision' || 
     latestAppeal.status === 'pending-hod-agreement');
  
  // Check if appeal deadline has passed
  const isAppealDeadlinePassed = activeCycle?.appealDeadline 
    ? new Date() > new Date(activeCycle.appealDeadline)
    : false;
  
  // Check if cycle is closed
  const isCycleClosed = activeCycle?.status === 'closed';
  
  // Step 3 status: "approved" if manager reviewed AND (appeal is finalized OR deadline passed with no pending appeal)
  // If there's a pending appeal, show "pending" status
  const appealStepStatus = managerReviewsArray.length > 0 
    ? (isAppealPending ? 'pending' : (isAppraisalFinalized || isAppealDeadlinePassed ? 'approved' : 'pending'))
    : 'pending';
  
  // Step 4 status: "approved" ONLY if cycle is closed (HR has finalized the cycle)
  const finalizedStepStatus = isCycleClosed ? 'approved' : 'pending';

  const stats = [
    {
      title: 'Current Cycle',
      value: activeCycle?.name || 'No Cycle',
      icon: '📅',
      trend: activeCycle ? 'Active' : 'None assigned',
    },
    { 
      title: 'Self-Assessment', 
      value: selfAssessmentStatus, 
      icon: '📝', 
      trend: `Due: ${selfAssessmentDue}` 
    },
    { 
      title: 'Manager Review', 
      value: managerReviewsArray.length > 0 ? 'Submitted' : 'Awaiting', 
      icon: '👔', 
      trend: managerReviewsArray.length > 0 
        ? `${managerReviewsArray[0]?.submittedAt 
            ? new Date(managerReviewsArray[0].submittedAt).toLocaleDateString()
            : 'Completed'}`
        : 'Pending review' 
    },
    { 
      title: 'Performance Score', 
      value: averageScore ? `${averageScore}/5` : 'N/A', 
      icon: '⭐', 
      trend: 'Last cycle' 
    },
  ];

  return (
    <Layout pageTitle="My Dashboard" pageDescription="Your personal appraisal information">
      <div className={styles.dashboardContainer}>
        {/* Statistics */}
        <div className={styles.statsGrid}>
          {stats.map((stat) => (
            <Card key={stat.title} variant="elevated" className={styles.statCard}>
              <div className={styles.statCardContent}>
                <div className={styles.statIcon}>{stat.icon}</div>
                <div className={styles.statInfo}>
                  <div className={styles.statLabel}>{stat.title}</div>
                  <div className={styles.statValue}>{stat.value}</div>
                  <div className={styles.statTrend}>{stat.trend}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className={styles.actionsRow}>
          <h2 className={styles.sectionTitle}>My Actions</h2>
          <div className={styles.actionButtons}>
            <button
              className={styles.actionButton}
              onClick={() => navigate(routeConfig.employee.myAppraisals)}
            >
              📋 My Appraisals
            </button>
            <button
              className={styles.actionButton}
              onClick={() => navigate(routeConfig.employee.myReviews)}
            >
              ⭐ My Reviews
            </button>
            <button 
              className={styles.actionButton} 
              onClick={() => {
                if (activeCycle) {
                  navigate(`/employee/self-review?cycleId=${activeCycle.id}`);
                } else {
                  navigate('/employee/self-review');
                }
              }}
            >
              ✍️ Self-Assessment
            </button>
            <button
              className={styles.actionButton}
              onClick={() => navigate(routeConfig.employee.goals)}
            >
              🎯 My Goals
            </button>
          </div>
        </div>

        {/* Active Cycles Section */}
        {activeCycle && (
          <Card variant="elevated" style={{ marginBottom: '2rem', borderLeft: '4px solid #10b981' }}>
            <CardHeader>
              <h3 className={styles.cardTitle}>Active Appraisal Cycle</h3>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Cycle Name</div>
                  <div style={{ color: '#1f2937', fontSize: '1.125rem', fontWeight: '600', marginTop: '0.5rem' }}>
                    {activeCycle.name}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#6b7280', fontSize: '0.875rem', fontWeight: '500' }}>Cycle Duration</div>
                  <div style={{ color: '#1f2937', fontSize: '1rem', marginTop: '0.5rem' }}>
                    {activeCycle.startDate &&
                      `${new Date(activeCycle.startDate).toLocaleDateString()} - ${new Date(activeCycle.endDate).toLocaleDateString()}`}
                  </div>
                </div>
              </div>
              {activeCycle.selfReviewDeadline && (
                <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#fef3c7', borderRadius: '0.375rem' }}>
                  <div style={{ color: '#b45309', fontSize: '0.875rem', fontWeight: '500' }}>⏰ Self-Review Deadline</div>
                  <div style={{ color: '#92400e', fontSize: '1rem', fontWeight: '600', marginTop: '0.25rem' }}>
                    {new Date(activeCycle.selfReviewDeadline).toLocaleDateString()}
                  </div>
                </div>
              )}
              <button
                className={styles.actionButton}
                onClick={() => navigate(`/employee/cycle/${activeCycle.id}`)}
                style={{ marginTop: '1rem', width: '100%' }}
              >
                View Cycle Details →
              </button>
            </CardBody>
          </Card>
        )}

        {/* Content Grid */}
        <div className={styles.grid2Col}>
          <Card variant="elevated">
            <CardHeader>
              <h3 className={styles.cardTitle}>Current Appraisal Status</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.statusSteps}>
                <div className={styles.step} style={{ opacity: selfReview ? '1' : '0.6' }}>
                  <div className={styles.stepNumber}>1</div>
                  <div className={styles.stepLabel}>Self-Assessment</div>
                  <StatusBadge status={selfReview && selfReview.status === 'submitted' ? 'approved' : selfReview && selfReview.status === 'draft' ? 'pending' : 'pending'} />
                </div>
                <div className={styles.step} style={{ opacity: selfReview && selfReview.status === 'submitted' ? '1' : '0.4' }}>
                  <div className={styles.stepNumber}>2</div>
                  <div className={styles.stepLabel}>Manager Review</div>
                  <StatusBadge status={managerReviewsArray.length > 0 ? 'approved' : 'pending'} />
                </div>
                <div className={styles.step} style={{ opacity: managerReviewsArray.length > 0 ? '1' : '0.4' }}>
                  <div className={styles.stepNumber}>3</div>
                  <div className={styles.stepLabel}>Pending Appeals</div>
                  <StatusBadge status={appealStepStatus} />
                </div>
                <div className={styles.step} style={{ opacity: isAppraisalFinalized && managerReviewsArray.length > 0 ? '1' : '0.4' }}>
                  <div className={styles.stepNumber}>4</div>
                  <div className={styles.stepLabel}>Finalized</div>
                  <StatusBadge status={finalizedStepStatus} />
                </div>
              </div>
            </CardBody>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <h3 className={styles.cardTitle}>Recent Updates</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.updatesList}>
                {activeCycle && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#3b82f6' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>Appraisal cycle "{activeCycle.name}" is active</div>
                      <div className={styles.updateTime}>
                        {activeCycle.startDate 
                          ? new Date(activeCycle.startDate).toLocaleDateString()
                          : 'Today'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {!selfReview && activeCycle && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#f59e0b' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>Self-assessment is now available</div>
                      <div className={styles.updateTime}>Pending submission</div>
                    </div>
                  </div>
                )}
                {selfReview && selfReview.status === 'draft' && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#ef4444' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>Your self-assessment is saved as draft (not submitted)</div>
                      <div className={styles.updateTime}>
                        {selfReview.updatedAt 
                          ? new Date(selfReview.updatedAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {selfReview && selfReview.status === 'submitted' && !managerReviewsArray.length && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#22c55e' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>Your self-assessment has been submitted</div>
                      <div className={styles.updateTime}>
                        {selfReview.submittedAt 
                          ? new Date(selfReview.submittedAt).toLocaleDateString()
                          : 'Submitted'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {managerReviewsArray.length > 0 && !isAppealPending && !latestAppeal && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#8b5cf6' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>Manager has reviewed your self-assessment</div>
                      <div className={styles.updateTime}>
                        {managerReviewsArray[0]?.submittedAt
                          ? new Date(managerReviewsArray[0].submittedAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {managerReviewsArray.length > 0 && !isAppealPending && !latestAppeal && !isAppealDeadlinePassed && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#22c55e' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>✅ Your appraisal is finalized - Appeal window is now open</div>
                      <div className={styles.updateTime}>
                        {managerReviewsArray[0]?.createdAt
                          ? new Date(managerReviewsArray[0].createdAt).toLocaleDateString()
                          : 'Ready for appeal'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {latestAppeal && latestAppeal.status === 'pending-hod-feedback' && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#f59e0b' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>🔔 Your appeal has been submitted and is under review by HOD</div>
                      <div className={styles.updateTime}>
                        {latestAppeal.submittedAt
                          ? new Date(latestAppeal.submittedAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {latestAppeal && latestAppeal.status === 'pending-dean-decision' && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#f59e0b' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>⏳ HOD has reviewed your appeal - Awaiting Dean decision</div>
                      <div className={styles.updateTime}>
                        {latestAppeal.hodFeedbackAt
                          ? new Date(latestAppeal.hodFeedbackAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {latestAppeal && latestAppeal.status === 'pending-hod-agreement' && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#f59e0b' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>⏳ Dean has decided on your appeal - Awaiting HOD final agreement</div>
                      <div className={styles.updateTime}>
                        {latestAppeal.deanDecidedAt
                          ? new Date(latestAppeal.deanDecidedAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {latestAppeal && latestAppeal.status === 'finalized' && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#22c55e' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>✅ Your appeal has been finalized - Appraisal is now complete</div>
                      <div className={styles.updateTime}>
                        {latestAppeal.hodAgreedAt
                          ? new Date(latestAppeal.hodAgreedAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {latestAppeal && latestAppeal.status === 'overturned' && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#3b82f6' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>✅ Your appeal has been processed - Original appraisal upheld by Dean</div>
                      <div className={styles.updateTime}>
                        {latestAppeal.deanDecidedAt
                          ? new Date(latestAppeal.deanDecidedAt).toLocaleDateString()
                          : 'Recently'
                        }
                      </div>
                    </div>
                  </div>
                )}
                {isCycleClosed && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#6b7280' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>Appraisal cycle "{activeCycle?.name}" has been closed by HR</div>
                      <div className={styles.updateTime}>No new appeals can be submitted</div>
                    </div>
                  </div>
                )}
                {!activeCycle && (
                  <div className={styles.updateItem}>
                    <div className={styles.updateDot} style={{ backgroundColor: '#6b7280' }}></div>
                    <div className={styles.updateContent}>
                      <div className={styles.updateText}>No active cycles assigned to your department</div>
                      <div className={styles.updateTime}>Check back soon</div>
                    </div>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Performance Summary */}
        <Card variant="elevated">
          <CardHeader>
            <h3 className={styles.cardTitle}>Performance Summary</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>Last Review Score</div>
                <div className={styles.summaryValue}>
                  {averageScore ? `${averageScore}/5.0` : 'N/A'}
                </div>
                <div className={styles.summarySubtext}>
                  {averageScore ? (Number(averageScore) >= 4 ? 'Exceeds Expectations' : Number(averageScore) >= 3 ? 'Meets Expectations' : 'Needs Improvement') : 'No reviews yet'}
                </div>
              </div>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>Manager Feedback</div>
                <div className={styles.summaryValue}>{managerReviewsArray.length}</div>
                <div className={styles.summarySubtext}>
                  {managerReviewsArray.length} review{managerReviewsArray.length !== 1 ? 's' : ''} received
                </div>
              </div>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>Active Objectives</div>
                <div className={styles.summaryValue}>{objectives?.length || 0}</div>
                <div className={styles.summarySubtext}>
                  {objectives?.length ? 'In progress' : 'None assigned'}
                </div>
              </div>
              <div className={styles.summaryItem}>
                <div className={styles.summaryLabel}>Completion Rate</div>
                <div className={styles.summaryValue}>
                  {objectives && objectives.length > 0
                    ? `${Math.round((objectives.filter(o => o.status === 'completed').length / objectives.length) * 100)}%`
                    : 'N/A'}
                </div>
                <div className={styles.summarySubtext}>Overall progress</div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Goals / Objectives */}
        <Card variant="elevated">
          <CardHeader>
            <h3 className={styles.cardTitle}>My Objectives for {activeCycle?.name || 'Current Cycle'}</h3>
          </CardHeader>
          <CardBody>
            {objectives && objectives.length > 0 ? (
              <div className={styles.goalsList}>
                {objectives.slice(0, 3).map((objective) => (
                  <div key={objective.id} className={styles.goalItem}>
                    <div className={styles.goalContent}>
                      <div className={styles.goalTitle}>{objective.title}</div>
                      <div className={styles.goalDesc}>{objective.description}</div>
                    </div>
                    <div className={styles.goalProgress}>
                      <div className={styles.roleBar}>
                        <div
                          className={styles.roleProgress}
                          style={{
                            width: `${objective.actualValue && objective.targetValue ? (objective.actualValue / objective.targetValue) * 100 : 0}%`,
                          }}
                        ></div>
                      </div>
                      <span className={styles.progressText}>
                        {objective.actualValue && objective.targetValue
                          ? `${Math.round((objective.actualValue / objective.targetValue) * 100)}%`
                          : `Weight: ${objective.weight || 0}%`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                <p>No objectives assigned for this cycle</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
