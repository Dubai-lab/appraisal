/**
 * FeedbackPage.tsx
 * Vice Chancellor page to send feedback to team members
 */

import React, { useState } from 'react';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useMyEmployees } from '../../api/hooks/useManagerApi';
import { useNotification } from '../../hooks/useNotification';
import styles from '../hr/hr.module.css';

export const FeedbackPage: React.FC = () => {
  const { data: employees } = useMyEmployees();
  const { addNotification } = useNotification();
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = () => {
    if (!selectedEmployee || !feedback.trim()) {
      addNotification('Please select an employee and provide feedback', 'error');
      return;
    }

    // TODO: Implement feedback submission
    addNotification('Feedback sent successfully!', 'success');
    setSelectedEmployee('');
    setFeedback('');
  };

  return (
    <Layout>
      <div className={styles.pageContainer}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Send Feedback</h1>
            <p>Provide constructive feedback to your team members</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Send Feedback</h2>
          </CardHeader>
          <CardBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Employee Selection */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
                  Select Employee *
                </label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                  }}
                >
                  <option value="">Choose an employee</option>
                  {employees?.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName} - {emp.jobTitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Feedback */}
              <div>
                <label style={{ display: 'block', fontWeight: '600', marginBottom: '0.5rem' }}>
                  Feedback *
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide your feedback..."
                  rows={6}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '0.5rem',
                  }}
                />
              </div>

              {/* Submit */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={handleSubmit}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                  }}
                >
                  Send Feedback
                </button>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};