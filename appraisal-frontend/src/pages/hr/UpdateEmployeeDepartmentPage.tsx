/**
 * UpdateEmployeeDepartmentPage.tsx
 * HR page for updating employee department assignment
 */

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../../components/layout/Layout';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { useAdmin } from '../../hooks/useAdmin';
import { useNotification } from '../../hooks/useNotification';
import hrApi from '../../api/endpoints/hr';
import employeesApi from '../../api/endpoints/employees';
import styles from './hr.module.css';
import type { Employee } from '../../types/employee.types';
import type { Department } from '../../types/department.types';

export const UpdateEmployeeDepartmentPage = () => {
  const navigate = useNavigate();
  const { employeeId } = useParams<{ employeeId: string }>();
  const { getDepartments } = useAdmin();
  const { addNotification } = useNotification();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Load employee and departments
  useEffect(() => {
    const loadData = async () => {
      if (!employeeId) {
        addNotification('Employee ID is required', 'error');
        navigate('/hr/employees');
        return;
      }

      try {
        setIsDataLoading(true);
        const [emp, depts] = await Promise.all([
          employeesApi.getById(employeeId),
          getDepartments(),
        ]);
        
        setEmployee(emp);
        setDepartments(depts);
        setSelectedDepartmentId(emp.department?.id || '');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Failed to load data';
        setError(errorMsg);
        addNotification(errorMsg, 'error');
      } finally {
        setIsDataLoading(false);
      }
    };

    loadData();
  }, [employeeId, getDepartments, addNotification, navigate]);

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
      await hrApi.updateEmployeeDepartment(employeeId, selectedDepartmentId);
      addNotification(
        `${employee?.firstName} ${employee?.lastName} has been transferred successfully`,
        'success'
      );
      navigate('/hr/employees');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update employee department';
      setError(errorMsg);
      addNotification(errorMsg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/hr/employees');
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
            <h2>Update Employee Department</h2>
            <p className={styles.subtitle}>
              Transfer {employee.firstName} {employee.lastName} to a different department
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
                  New Department <span className={styles.required}>*</span>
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
                  {departments.map((dept) => (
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
