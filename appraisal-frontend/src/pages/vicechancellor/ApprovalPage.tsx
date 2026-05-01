/**
 * ApprovalPage.tsx
 * Vice Chancellor page to monitor and approve reviews or requests
 */

import React from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import styles from '../hr/hr.module.css';

export const ApprovalPage: React.FC = () => {
  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Approvals</h1>
            <p>Review and approve pending items</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Pending Approvals</h2>
          </CardHeader>
          <CardBody>
            <p>No pending approvals at this time.</p>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};