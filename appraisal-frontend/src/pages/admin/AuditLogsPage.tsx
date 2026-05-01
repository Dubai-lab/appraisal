/**
 * AuditLogsPage.tsx
 * Admin page for viewing system audit logs
 * LIVE DATA - Fetches from backend API
 */

import { useState, useEffect } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import auditApi, { type AuditLog } from '../../api/endpoints/audit';
import styles from './admin.module.css';

interface DisplayAuditLog extends AuditLog {
  userName: string;
  formattedTime: string;
}

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState<DisplayAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    action: '',
    actorId: '',
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 20,
  });

  useEffect(() => {
    loadLogs();
  }, [pagination.currentPage]);

  const loadLogs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const skip = (pagination.currentPage - 1) * pagination.itemsPerPage;
      const data = await auditApi.getLogs(
        filters.action || undefined,
        filters.actorId || undefined,
        skip,
        pagination.itemsPerPage,
      );

      const displayLogs = data.items.map((log) => ({
        ...log,
        userName: `${log.actor?.firstName || 'Unknown'} ${log.actor?.lastName || ''}`,
        formattedTime: log.timestamp 
          ? new Date(log.timestamp).toLocaleString() 
          : 'N/A',
      }));

      setLogs(displayLogs);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load audit logs';
      setError(errorMessage);
      console.error('Error loading audit logs:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value });
    setPagination({ ...pagination, currentPage: 1 });
  };

  const handleReset = () => {
    setFilters({
      action: '',
      actorId: '',
    });
    setPagination({ ...pagination, currentPage: 1 });
  };

  const getActionBadgeColor = (action: string) => {
    const actionUpper = action?.toUpperCase() || '';
    switch (actionUpper) {
      case 'CREATE':
        return '#10b981';
      case 'UPDATE':
        return '#3b82f6';
      case 'DELETE':
        return '#ef4444';
      case 'APPROVE':
        return '#8b5cf6';
      case 'REJECT':
        return '#f59e0b';
      case 'EXPORT':
        return '#06b6d4';
      case 'LOGIN':
        return '#6366f1';
      default:
        return '#6b7280';
    }
  };

  if (error) {
    return (
      <Layout
        pageTitle="Audit Logs"
        pageDescription="System audit log history and user activities"
      >
        <div className={styles.pageContainer}>
          <Card variant="elevated">
            <CardBody>
              <div style={{ color: '#dc2626', padding: '1.5rem' }}>
                <p>Error loading audit logs: {error}</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout
      pageTitle="Audit Logs"
      pageDescription="System audit log history and user activities"
    >
      <div className={styles.pageContainer}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>System Audit Logs</h1>
            <p>Track all system activities and user actions in real-time</p>
          </div>
        </div>

        {/* Filters */}
        <Card variant="outlined">
          <CardHeader>
            <h3>Filters</h3>
          </CardHeader>
          <CardBody>
            <div className={styles.filterGrid}>
              {/* Action Filter */}
              <div className={styles.formGroup}>
                <label htmlFor="action" className={styles.label}>
                  Action Type
                </label>
                <select
                  id="action"
                  name="action"
                  value={filters.action}
                  onChange={handleFilterChange}
                  className={styles.input}
                >
                  <option value="">All Actions</option>
                  <option value="CREATE">Create</option>
                  <option value="UPDATE">Update</option>
                  <option value="DELETE">Delete</option>
                  <option value="APPROVE">Approve</option>
                  <option value="REJECT">Reject</option>
                  <option value="EXPORT">Export</option>
                  <option value="LOGIN">Login</option>
                </select>
              </div>

              {/* Reset Button */}
              <button
                className={styles.secondaryButton}
                onClick={handleReset}
                style={{ height: 'fit-content', marginTop: 'auto' }}
              >
                ↺ Reset Filters
              </button>
            </div>
          </CardBody>
        </Card>

        {/* Logs Table */}
        <Card variant="elevated">
          <CardHeader>
            <h3>
              {isLoading ? 'Loading...' : `Audit Logs (${logs.length} displayed)`}
            </h3>
          </CardHeader>
          <CardBody>
            {isLoading ? (
              <div className={styles.loadingState}>
                <p>Loading audit logs...</p>
              </div>
            ) : logs.length === 0 ? (
              <div className={styles.emptyState}>
                <p>No audit logs found</p>
              </div>
            ) : (
              <div className={styles.auditTable}>
                <div className={styles.tableHeader}>
                  <div className={styles.colTimestamp}>Timestamp</div>
                  <div className={styles.colUser}>User</div>
                  <div className={styles.colAction}>Action</div>
                  <div className={styles.colResource}>Resource</div>
                </div>

                {logs.map((log) => (
                  <div key={log.id} className={styles.tableRow}>
                    <div className={styles.colTimestamp}>
                      <span className={styles.badge} style={{ whiteSpace: 'nowrap' }}>
                        {log.formattedTime}
                      </span>
                    </div>
                    <div className={styles.colUser}>
                      <span>{log.userName}</span>
                      <span className={styles.secondaryText}>{log.actor?.email}</span>
                    </div>
                    <div className={styles.colAction}>
                      <span
                        className={styles.actionBadge}
                        style={{ backgroundColor: getActionBadgeColor(log.action) }}
                      >
                        {log.action}
                      </span>
                    </div>
                    <div className={styles.colResource}>
                      <div>
                        <span>{log.resource || 'System'}</span>
                        {log.details && (
                          <p className={styles.secondaryText}>{JSON.stringify(log.details).substring(0, 100)}</p>
                        )}
                      </div>
                    </div>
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
