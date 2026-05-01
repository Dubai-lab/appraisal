/**
 * Dean Consistency Reports Page
 * Page for Dean to view consistency analysis and identify anomalies
 */

import { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useConsistencyReport, useDepartmentSummaryStats } from '../../hooks/useDean';
import styles from './dean.module.css';

export const ConsistencyReportsPage = () => {
  const [activeTab, setActiveTab] = useState<'department' | 'rating-distribution' | 'appeal-trends'>('department');
  const { data: reportData, isLoading } = useConsistencyReport();
  const { data: deptStatsData } = useDepartmentSummaryStats();

  const ratingDistribution = reportData?.ratingDistribution || {};
  const appealTrends = reportData?.appealTrends || [];
  const anomalies = reportData?.anomalies || [];
  const deptStats = deptStatsData || [];

  if (isLoading) {
    return (
      <Layout>
        <div className={styles.pageContainer}>
          <h1>Consistency Reports</h1>
          <Card>
            <CardBody>
              <p>Loading reports...</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  // Calculate average rating
  const avgRating =
    deptStats.length > 0
      ? (deptStats.reduce((sum: number, d: unknown) => {
          const dept = d as Record<string, unknown>;
          const rating = dept.avgRating;
          return sum + (typeof rating === 'number' ? rating : 0);
        }, 0) / deptStats.length).toFixed(2)
      : 0;

  // Calculate promotion rate
  const avgPromotionRate =
    deptStats.length > 0
      ? (deptStats.reduce((sum: number, d: unknown) => {
          const dept = d as Record<string, unknown>;
          const rate = dept.promotionRate;
          return sum + (typeof rate === 'number' ? rate : 0);
        }, 0) / deptStats.length).toFixed(1)
      : 0;

  return (
    <Layout>
      <div className={styles.pageContainer}>
        <div style={{ marginBottom: '2rem' }}>
          <h1>Consistency Reports</h1>
          <p style={{ color: '#6b7280', marginTop: '0.5rem' }}>
            Monitor department consistency and identify evaluation anomalies
          </p>
        </div>

        {/* Key Metrics */}
        <div className={styles.metricsGrid}>
          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{avgRating}</div>
              <div className={styles.metricLabel}>University Avg Rating</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{deptStats.length}</div>
              <div className={styles.metricLabel}>Total Departments</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue}>{avgPromotionRate}%</div>
              <div className={styles.metricLabel}>Avg Promotion Rate</div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className={styles.metricCard}>
              <div className={styles.metricValue} style={{ color: '#dc2626' }}>
                {anomalies.length}
              </div>
              <div className={styles.metricLabel}>Flagged Anomalies</div>
            </CardBody>
          </Card>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb' }}>
          {(['department', 'rating-distribution', 'appeal-trends'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '1rem 1.5rem',
                backgroundColor: activeTab === tab ? 'white' : 'transparent',
                borderBottom: activeTab === tab ? '2px solid #3b82f6' : 'none',
                color: activeTab === tab ? '#3b82f6' : '#6b7280',
                border: 'none',
                cursor: 'pointer',
                fontWeight: '500',
              }}
            >
              {tab === 'department'
                ? 'Department Analysis'
                : tab === 'rating-distribution'
                ? 'Rating Distribution'
                : 'Appeal Trends'}
            </button>
          ))}
        </div>

        {/* Department Comparison */}
        {activeTab === 'department' && (
          <div>
            <Card>
              <CardHeader>
                <h3>Department Comparison</h3>
              </CardHeader>
              <CardBody>
                {deptStats.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                          <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                            Department
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            HOD
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Avg Rating
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Promotion Rate
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Deviation
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Status
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {deptStats.map((dept: unknown) => {
                          const d = dept as Record<string, unknown>;
                          const deptAvgRating = (d.avgRating as number) || 0;
                          const avgRatingNum = typeof avgRating === 'string' ? parseFloat(avgRating) : parseFloat(String(avgRating));
                          const deviation = Math.abs(deptAvgRating - avgRatingNum);
                          const isAnomaly = deviation > 0.5;
                          const deptId = d.id as React.Key;
                          return (
                            <tr key={deptId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                              <td style={{ padding: '1rem' }}>
                                <div style={{ fontWeight: '500' }}>{String(d.name)}</div>
                                <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                                  {String(d.employeeCount)} employees
                                </div>
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center', color: '#6b7280' }}>
                                {String(d.hodName || '-')}
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <span
                                  style={{
                                    backgroundColor: '#e0e7ff',
                                    color: '#4f46e5',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '4px',
                                    fontSize: '0.9rem',
                                    fontWeight: '500',
                                  }}
                                >
                                  {deptAvgRating.toFixed(2)}
                                </span>
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                {(((d.promotionRate as number) || 0)).toFixed(1)}%
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <span
                                  style={{
                                    color: isAnomaly ? '#dc2626' : '#6b7280',
                                    fontWeight: isAnomaly ? '600' : 'normal',
                                  }}
                                >
                                  {isAnomaly ? '+' : ''}{deviation.toFixed(2)}
                                </span>
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                {isAnomaly ? (
                                  <span
                                    style={{
                                      backgroundColor: '#fee2e2',
                                      color: '#991b1b',
                                      padding: '0.25rem 0.75rem',
                                      borderRadius: '4px',
                                      fontSize: '0.85rem',
                                    }}
                                  >
                                    ⚠ Anomaly
                                  </span>
                                ) : (
                                  <span
                                    style={{
                                      backgroundColor: '#dcfce7',
                                      color: '#166534',
                                      padding: '0.25rem 0.75rem',
                                      borderRadius: '4px',
                                      fontSize: '0.85rem',
                                    }}
                                  >
                                    Normal
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ textAlign: 'center', color: '#6b7280' }}>
                    No department data available
                  </p>
                )}
              </CardBody>
            </Card>
          </div>
        )}

        {/* Rating Distribution */}
        {activeTab === 'rating-distribution' && (
          <div>
            <Card>
              <CardHeader>
                <h3>Rating Distribution</h3>
              </CardHeader>
              <CardBody>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                  {[1, 2, 3, 4, 5].map((rating) => {
                    const count = ratingDistribution[rating] || 0;
                    const total = Object.values(ratingDistribution).reduce((sum: number, val: unknown) => sum + (typeof val === 'number' ? val : 0), 0);
                    const percentage = total > 0 ? (count / total) * 100 : 0;

                    return (
                      <div key={rating} style={{ textAlign: 'center' }}>
                        <div
                          style={{
                            backgroundColor: '#e0e7ff',
                            padding: '1.5rem',
                            borderRadius: '8px',
                            marginBottom: '1rem',
                          }}
                        >
                          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#4f46e5' }}>
                            {count}
                          </div>
                          <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                            ({percentage.toFixed(1)}%)
                          </div>
                        </div>
                        <div style={{ fontWeight: '500' }}>Rating {rating}</div>
                        <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                          {rating === 1 && 'Needs Improvement'}
                          {rating === 2 && 'Below Expectations'}
                          {rating === 3 && 'Meets Expectations'}
                          {rating === 4 && 'Exceeds Expectations'}
                          {rating === 5 && 'Outstanding'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #e5e7eb' }}>
                  <h4 style={{ marginBottom: '1rem' }}>Distribution Analysis</h4>
                  <p style={{ color: '#6b7280', lineHeight: '1.6' }}>
                    The distribution should approximate a normal curve centered around rating 3. Skewed distributions may indicate:
                  </p>
                  <ul style={{ color: '#6b7280', lineHeight: '1.8', marginLeft: '1.5rem' }}>
                    <li><strong>High concentration in 4-5:</strong> Possible grade inflation or lenient evaluation</li>
                    <li><strong>High concentration in 1-2:</strong> Possible harsh evaluation or performance issues</li>
                    <li><strong>Centered at 3:</strong> Standard, balanced evaluation distribution</li>
                  </ul>
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {/* Appeal Trends */}
        {activeTab === 'appeal-trends' && (
          <div>
            <Card>
              <CardHeader>
                <h3>Appeal Trends by Department</h3>
              </CardHeader>
              <CardBody>
                {appealTrends.length > 0 ? (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                          <th style={{ textAlign: 'left', padding: '1rem', fontWeight: '600' }}>
                            Department
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Total Appeals
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Approved
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Rejected
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Approval Rate
                          </th>
                          <th style={{ textAlign: 'center', padding: '1rem', fontWeight: '600' }}>
                            Insight
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {appealTrends.map((trend: unknown) => {
                          const t = trend as Record<string, unknown>;
                          const total = t.total as number;
                          const approvalRate = total > 0
                            ? (((t.approved as number) / total) * 100).toFixed(1)
                            : '0';
                          const flagged = parseFloat(approvalRate) > 50;

                          return (
                            <tr key={t.departmentId as React.Key} style={{ borderBottom: '1px solid #f3f4f6' }}>
                              <td style={{ padding: '1rem' }}>
                                <div style={{ fontWeight: '500' }}>{String(t.departmentName)}</div>
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                {String(total)}
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center', color: '#10b981' }}>
                                {String(t.approved)}
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center', color: '#dc2626' }}>
                                {String(t.rejected)}
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center' }}>
                                <span
                                  style={{
                                    backgroundColor: flagged ? '#fee2e2' : '#dcfce7',
                                    color: flagged ? '#991b1b' : '#166534',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '4px',
                                    fontSize: '0.9rem',
                                    fontWeight: '500',
                                  }}
                                >
                                  {approvalRate}%
                                </span>
                              </td>
                              <td style={{ padding: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
                                {flagged ? '⚠ High appeal rate' : 'Normal'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p style={{ textAlign: 'center', color: '#6b7280' }}>
                    No appeal data available
                  </p>
                )}
              </CardBody>
            </Card>
          </div>
        )}

        {/* Anomalies Alert */}
        {anomalies.length > 0 && (
          <Card style={{ marginTop: '2rem', borderLeft: '4px solid #dc2626' }}>
            <CardHeader>
              <h3 style={{ color: '#dc2626' }}>🚨 Flagged Anomalies ({anomalies.length})</h3>
            </CardHeader>
            <CardBody>
              <div style={{ display: 'grid', gap: '1rem' }}>
                {anomalies.map((anomaly: unknown, idx: number) => {
                  const a = anomaly as Record<string, unknown>;
                  return (
                    <div
                      key={idx}
                      style={{
                        padding: '1rem',
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        borderRadius: '6px',
                      }}
                    >
                      <div style={{ fontWeight: '600', color: '#991b1b', marginBottom: '0.5rem' }}>
                        {String(a.type)}
                      </div>
                      <div style={{ color: '#7f1d1d', fontSize: '0.95rem' }}>
                        {String(a.description)}
                      </div>
                      {a.action ? (
                        <div style={{ fontSize: '0.85rem', color: '#991b1b', marginTop: '0.5rem', fontStyle: 'italic' }}>
                          → Recommended action: {String(a.action)}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>
        )}

        {/* Recommendations */}
        <Card style={{ marginTop: '2rem' }}>
          <CardHeader>
            <h3>Recommendations for Dean</h3>
          </CardHeader>
          <CardBody>
            <ul style={{ lineHeight: '1.8', color: '#374151' }}>
              <li>Review departments with anomalies for potential calibration meetings</li>
              <li>Monitor departments with high appeal approval rates - may indicate HOD evaluation issues</li>
              <li>Ensure rating distribution across university is balanced and follows normal curve</li>
              <li>Follow up with HODs who show extreme deviation from university average</li>
              <li>Document all major deviations for audit trail and future reference</li>
            </ul>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};

export default ConsistencyReportsPage;
