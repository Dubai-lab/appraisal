import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useResetPassword } from '../../api/hooks/useAuthApi';
import styles from './auth.module.css';

export const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetMutation = useResetPassword();

  const email = searchParams.get('email') || '';
  
  // If no email provided, redirect back to forgot password
  if (!email) {
    return (
      <div className={styles['login-wrapper']}>
        <div className={styles.container}>
          <div className={styles['password-box']}>
            <div className={styles.header}>
              <h1>Reset Password</h1>
            </div>
            <div style={{ color: '#dc2626', padding: '1.5rem', marginBottom: '1rem' }}>
              <p>No email provided. Please request a password reset first.</p>
            </div>
            <button
              onClick={() => navigate('/forgot-password')}
              className={styles['login-button']}
              style={{ marginTop: '1rem' }}
            >
              Go to Forgot Password
            </button>
          </div>
        </div>

        {/* Footer - Full Width */}
        <div className={styles['page-footer']}>
          <div className={styles['footer-content']}>
            <div className={styles['footer-section']}>
              <h4>Contact</h4>
              <p>Kigali - Rwanda</p>
              <p><a href="tel:+250791376936">+250 791 376 936</a></p>
              <p><a href="mailto:suahgideonp@gmail.com">suahgideonp@gmail.com</a></p>
            </div>
          </div>
          <div className={styles['footer-divider']}></div>
          <div className={styles['footer-copyright']}>
            © All Right Reserved. Designed By <a href="mailto:suahgideonp@gmail.com">suahgideonp@gmail.com</a>
          </div>
        </div>
      </div>
    );
  }

  const [formData, setFormData] = useState({
    otp: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.otp) {
      newErrors.otp = 'OTP is required';
    } else if (formData.otp.length !== 6) {
      newErrors.otp = 'OTP must be 6 digits';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm() || !email) {
      return;
    }

    setIsLoading(true);

    try {
      await resetMutation.mutateAsync({
        email,
        otp: formData.otp,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      });

      // Show success and redirect
      navigate('/login', { state: { message: 'Password reset successful. Please login with your new password.' } });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to reset password';
      setErrors({ submit: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles['login-wrapper']}>
      <div className={styles.container}>
        <div className={styles['password-box']}>
          <div className={styles.header}>
            <h1>Reset Password</h1>
            <p>Enter the OTP sent to your email and your new password</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {errors.submit && (
              <div className={styles['error-message']}>
                {errors.submit}
              </div>
            )}

            <div className={styles['form-group']}>
              <label htmlFor="otp">One-Time Password (OTP)</label>
              <input
                id="otp"
                type="text"
                name="otp"
                value={formData.otp}
                onChange={handleChange}
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                disabled={isLoading}
                className={errors.otp ? styles['input-error'] : ''}
              />
              {errors.otp && (
                <span className={styles['field-error']}>{errors.otp}</span>
              )}
            </div>

            <div className={styles['form-group']}>
              <label htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type="password"
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
                disabled={isLoading}
                className={errors.newPassword ? styles['input-error'] : ''}
              />
              {errors.newPassword && (
                <span className={styles['field-error']}>{errors.newPassword}</span>
              )}
            </div>

            <div className={styles['form-group']}>
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
                disabled={isLoading}
                className={errors.confirmPassword ? styles['input-error'] : ''}
              />
              {errors.confirmPassword && (
                <span className={styles['field-error']}>{errors.confirmPassword}</span>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={styles['login-button']}
            >
              {isLoading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
          <div className={styles.footer}>
            <a href="/login">Back to Login</a>
          </div>
        </div>
      </div>

      {/* Footer - Full Width */}
      <div className={styles['page-footer']}>
        <div className={styles['footer-content']}>
          <div className={styles['footer-section']}>
            <h4>Contact</h4>
            <p>Kigali - Rwanda</p>
            <p><a href="tel:+250791376936">+250 791 376 936</a></p>
            <p><a href="mailto:suahgideonp@gmail.com">suahgideonp@gmail.com</a></p>
          </div>
        </div>
        <div className={styles['footer-divider']}></div>
        <div className={styles['footer-copyright']}>
          © All Right Reserved. Designed By <a href="mailto:suahgideonp@gmail.com">suahgideonp@gmail.com</a>
        </div>
      </div>
    </div>
  );
};
