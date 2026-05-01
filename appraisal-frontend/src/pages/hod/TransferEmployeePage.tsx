/**
 * TransferEmployeePage.tsx
 * HOD page for transferring employees between their managed departments
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useNotification } from '../../hooks/useNotification';
import { useHodDepartments } from '../../hooks/useHod';
import employeesApi from '../../api/endpoints/employees';
import styles from './hod.module.css';
import type { Employee } from '../../types/employee.types';
import type { Department } from '../../types/department.types';

export const TransferEmployeePage = () => {
  const navigate = useNavigate();
  const { employeeId } = useParams<{ employeeId: string }>();
  const { data: myDepartments = [] } = useHodDepartments();
  const { addNotification } = useNotification();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Load employee details
  useEffect(() => {
    const loadData = async () => {
      if (!employeeId) {
        addNotification('Employee ID is required', 'error');
        navigate('/hod/team');
        return;
      }

      try {
        setIsDataLoading(true);
        const emp = await employeesApi.getById(employeeId);
        setEmployee(emp);
        setSelectedDepartmentId(emp.department?.id || '');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load employee data';
        setError(errorMsg);
        addNotification(errorMsg, 'error');
      } finally {
        setIsDataLoading(false);
      }
    };

    loadData();
  }, [employeeId, addNotification, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!employeeId) {
      addNotification('Employee ID is missing', 'error');
      return;
    }

    if (!selectedDepartmentId) {
      setError('Please select a department');
      return;
    }

    if (selectedDepartmentId === employee?.department?.id) {
      setError('Please select a different department');
      return;
    }

    try {
      setIsLoading(true);
      await employeesApi.hodTransferDepartment(employeeId, selectedDepartmentId);
      addNotification(
        `${employee?.firstName} ${employee?.lastName} has been transferred successfully`,
        'success'
      );
      navigate('/hod/team');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to transfer employee';
      setError(errorMsg);
      addNotification(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/hod/team');
  };

  if (isDataLoading) {
    return (
      <Layout>
        <div className={styles.container}>
          <Card>
            <CardBody>
              <p>Loading...</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  if (!employee) {
    return (
      <Layout>
        <div className={styles.container}>
          <Card>
            <CardBody>
              <p className={styles.error}>Employee not found</p>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.container}>
        <Card>
          <CardHeader>
            <h2>Transfer Employee</h2>
            <p className={styles.subtitle}>
              Transfer {employee.firstName} {employee.lastName} to another department
            </p>
          </CardHeader>

          <CardBody>
            <form onSubmit={handleSubmit} className={styles.form}>
              {/* Employee Info Display */}
              <div className={styles.infoSection}>
                <h3>Employee Information</h3>
                <div className={styles.infoGrid}>
                  <div>
                    <label>Employee Code:</label>
                    <p>{employee.employeeCode}</p>
                  </div>
                  <div>
                    <label>Full Name:</label>
                    <p>{employee.firstName} {employee.lastName}</p>
                  </div>
                  <div>
                    <label>Email:</label>
                    <p>{employee.email}</p>
                  </div>
                  <div>
                    <label>Current Department:</label>
                    <p>{employee.department?.name || 'Not Assigned'}</p>
                  </div>
                </div>
              </div>

              {/* Department Selection */}
              <div className={styles.formGroup}>
                <label htmlFor="department">
                  Transfer To <span className={styles.required}>*</span>
                </label>
                <select
                  id="department"
                  value={selectedDepartmentId}
                  onChange={(e) => {
                    setSelectedDepartmentId(e.target.value);
                    setError('');
                  }}
                  className={styles.select}
                  disabled={isLoading}
                >
                  <option value="">-- Select Department --</option>
                  {myDepartments.map((dept: Department) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              {/* Error Message */}
              {error && <div className={styles.errorMessage}>{error}</div>}

              {/* Action Buttons */}
              <div className={styles.formActions}>
                <button
                  type="submit"
                  disabled={isLoading}
                  className={styles.submitButton}
                >
                  {isLoading ? 'Processing...' : 'Transfer Employee'}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isLoading}
                  className={styles.cancelButton}
                >
                  Cancel
                </button>
              </div>
            </form>
          </CardBody>
        </Card>
      </div>
    </Layout>
  );
};
