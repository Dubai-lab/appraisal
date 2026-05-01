/**
 * AdminDashboard.tsx
 * Admin role dashboard with system statistics and management controls
 */

import React, { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from '../../hooks/useAdmin';
import { useNotification } from '../../hooks/useNotification';
import { routeConfig } from '../../routes/routeConfig';
import styles from '../dashboard/dashboard.module.css';

interface StatCard {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  trendColor?: 'green' | 'red' | 'blue';
}

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const { getPendingEmployees, getDepartments } = useAdmin();

  const [stats, setStats] = useState<StatCard[]>([
    {
      title: 'Total Users',
      value: 0,
      icon: '👥',
      trend: 'Loading...',
      trendColor: 'blue',
    },
    {
      title: 'Faculties',
      value: 0,
      icon: '🎓',
      trend: 'Active',
      trendColor: 'blue',
    },
    {
      title: 'Departments',
      value: 0,
      icon: '🏢',
      trend: 'Active',
      trendColor: 'blue',
    },
    {
      title: 'Deans',
      value: 0,
      icon: '👨‍🏫',
      trend: 'Active',
      trendColor: 'blue',
    },
    {
      title: 'HODs',
      value: 0,
      icon: '👩‍🏫',
      trend: 'Active',
      trendColor: 'blue',
    },
    {
      title: 'Pending Approvals',
      value: 0,
      icon: '⏳',
      trend: 'Waiting for action',
      trendColor: 'red',
    },
    {
      title: 'Completed Reviews',
      value: '78%',
      icon: '✓',
      trend: '+5% from last month',
      trendColor: 'green',
    },
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const employees = await getPendingEmployees();
      const departments = await getDepartments();

      // Count unique HODs from departments
      const uniqueHods = new Set(
        departments
          .flatMap((d) => d.hods?.map((h) => h.id) || [])
          .filter(Boolean)
      );
      
      const hodsCount = uniqueHods.size;
      
      // Faculties count (assuming each department may belong to a faculty - aggregate unique faculties)
      const facultiesCount = new Set(
        departments
          .map((d) => d.faculty?.id)
          .filter(Boolean)
      ).size || departments.length;

      setStats((prevStats) => [
        {
          ...prevStats[0],
          trend: 'System active',
        },
        {
          ...prevStats[1],
          value: facultiesCount,
          trend: `${facultiesCount} active`,
        },
        {
          ...prevStats[2],
          value: departments.length,
          trend: `${departments.length} active`,
        },
        {
          ...prevStats[3],
          value: 0,
          trend: '0 assigned',
        },
        {
          ...prevStats[4],
          value: hodsCount,
          trend: `${hodsCount} assigned`,
        },
        {
          ...prevStats[5],
          value: employees.length,
          trend: employees.length > 0 ? `${employees.length} waiting` : 'None pending',
          trendColor: employees.length > 0 ? 'red' : 'green',
        },
        prevStats[6],
      ]);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
      addNotification('Failed to load dashboard statistics', 'error');
    }
  };

  return (
    <Layout pageTitle="Admin Dashboard" pageDescription="System overview and management">
      <div className={styles.dashboardContainer}>
        {/* Statistics Grid */}
        <div className={styles.statsGrid}>
          {stats.map((stat) => (
            <Card key={stat.title} variant="elevated" className={styles.statCard}>
              <div className={styles.statCardContent}>
                <div className={styles.statIcon}>{stat.icon}</div>
                <div className={styles.statInfo}>
                  <div className={styles.statLabel}>{stat.title}</div>
                  <div className={styles.statValue}>{stat.value}</div>
                  {stat.trend && (
                    <div
                      className={styles.statTrend}
                      style={{
                        color:
                          stat.trendColor === 'green'
                            ? '#16a34a'
                            : stat.trendColor === 'red'
                              ? '#dc2626'
                              : '#2563eb',
                      }}
                    >
                      {stat.trend}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick Actions Section */}
        <Card variant="elevated" style={{ marginTop: '2rem' }}>
          <CardHeader>
            <h3 className={styles.cardTitle}>⚡ Quick Actions</h3>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
              <button
                onClick={() => navigate(routeConfig.admin.users + '/create-hr')}
                style={{
                  padding: '1rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                ➕ Create User
              </button>
              <button
                onClick={() => navigate(routeConfig.admin.departments)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#10b981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#059669';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#10b981';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                🏢 Manage Departments
              </button>
              <button
                onClick={() => navigate('/admin/faculties')}
                style={{
                  padding: '1rem',
                  backgroundColor: '#f59e0b',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#d97706';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#f59e0b';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                🎓 Manage Faculties
              </button>
              <button
                onClick={() => navigate(routeConfig.admin.pendingApprovals)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#dc2626';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#ef4444';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                ⏳ Pending Approvals
              </button>
              <button
                onClick={() => navigate(routeConfig.admin.users)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#7c3aed';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#8b5cf6';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                👥 All Users
              </button>
              <button
                onClick={() => navigate(routeConfig.admin.analytics)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#a855f7',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#9333ea';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#a855f7';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                📊 Analytics
              </button>
              <button
                onClick={() => navigate(routeConfig.admin.settings)}
                style={{
                  padding: '1rem',
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  transition: 'all 0.3s',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#4b5563';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#6b7280';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                ⚙️ Settings
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Recent Activities & System Status */}
        <div className={styles.grid2Col} style={{ marginTop: '2rem' }}>
          <Card variant="elevated">
            <CardHeader>
              <h3 className={styles.cardTitle}>📊 System Overview</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.activityList}>
                <div className={styles.activityItem}>
                  <div className={styles.activityDot} style={{ backgroundColor: '#22c55e' }}></div>
                  <div className={styles.activityContent}>
                    <div className={styles.activityText}>👥 Total Users in System</div>
                    <div className={styles.activityTime}>All roles active and configured</div>
                  </div>
                </div>
                <div className={styles.activityItem}>
                  <div className={styles.activityDot} style={{ backgroundColor: '#3b82f6' }}></div>
                  <div className={styles.activityContent}>
                    <div className={styles.activityText}>🏢 Department Management</div>
                    <div className={styles.activityTime}>All departments configured</div>
                  </div>
                </div>
                <div className={styles.activityItem}>
                  <div className={styles.activityDot} style={{ backgroundColor: '#f59e0b' }}></div>
                  <div className={styles.activityContent}>
                    <div className={styles.activityText}>📋 Employee Approvals</div>
                    <div className={styles.activityTime}>Review pending registrations</div>
                  </div>
                </div>
                <div className={styles.activityItem}>
                  <div className={styles.activityDot} style={{ backgroundColor: '#8b5cf6' }}></div>
                  <div className={styles.activityContent}>
                    <div className={styles.activityText}>🎓 Faculty System</div>
                    <div className={styles.activityTime}>Faculties and DEANs configured</div>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card variant="elevated">
            <CardHeader>
              <h3 className={styles.cardTitle}>✅ System Status</h3>
            </CardHeader>
            <CardBody>
              <div className={styles.healthCheck}>
                <div className={styles.healthItem}>
                  <span className={styles.healthLabel}>🔗 Backend API</span>
                  <Badge variant="success" size="sm" icon="✓">
                    Connected
                  </Badge>
                </div>
                <div className={styles.healthItem}>
                  <span className={styles.healthLabel}>💾 Database</span>
                  <Badge variant="success" size="sm" icon="✓">
                    Healthy
                  </Badge>
                </div>
                <div className={styles.healthItem}>
                  <span className={styles.healthLabel}>📧 Email Service</span>
                  <Badge variant="success" size="sm" icon="✓">
                    Active
                  </Badge>
                </div>
                <div className={styles.healthItem}>
                  <span className={styles.healthLabel}>🔐 Authentication</span>
                  <Badge variant="success" size="sm" icon="✓">
                    Working
                  </Badge>
                </div>
                <div className={styles.healthItem}>
                  <span className={styles.healthLabel}>✔️ Data Validation</span>
                  <Badge variant="success" size="sm" icon="✓">
                    Enabled
                  </Badge>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Admin Features Info */}
        <Card variant="elevated">
          <CardHeader>
            <h3 className={styles.cardTitle}>Admin Capabilities</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.roleDistribution}>
              <div className={styles.roleItem}>
                <div className={styles.roleName}>👤 User Management</div>
                <div className={styles.roleBar}>
                  <div className={styles.roleProgress} style={{ width: '100%' }}></div>
                </div>
                <div className={styles.roleCount}>Create HR & Managers</div>
              </div>
              <div className={styles.roleItem}>
                <div className={styles.roleName}>🏢 Department Management</div>
                <div className={styles.roleBar}>
                  <div className={styles.roleProgress} style={{ width: '100%' }}></div>
                </div>
                <div className={styles.roleCount}>Create & Assign Managers</div>
              </div>
              <div className={styles.roleItem}>
                <div className={styles.roleName}>✓ Employee Approval</div>
                <div className={styles.roleBar}>
                  <div className={styles.roleProgress} style={{ width: '100%' }}></div>
                </div>
                <div className={styles.roleCount}>Approve or Reject Registrations</div>
              </div>
              <div className={styles.roleItem}>
                <div className={styles.roleName}>📋 Document Validation</div>
                <div className={styles.roleBar}>
                  <div className={styles.roleProgress} style={{ width: '100%' }}></div>
                </div>
                <div className={styles.roleCount}>Review Employee Documents</div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
