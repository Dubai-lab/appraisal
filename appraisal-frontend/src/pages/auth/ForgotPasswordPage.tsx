import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForgotPassword } from '../../api/hooks/useAuthApi';
import styles from './auth.module.css';

export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const forgotMutation = useForgotPassword();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = () => {
    if (!email) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail()) {
      return;
    }

    setIsLoading(true);

    try {
      await forgotMutation.mutateAsync({ email });
      setSuccess(true);
      setEmail('');

      // Redirect to reset password page with email as query param after 2 seconds
      setTimeout(() => {
        navigate(`/reset-password?email=${encodeURIComponent(email)}`);
      }, 2000);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send reset email';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles['login-wrapper']}>
        <div className={styles.container}>
          <div className={styles['password-box']}>
            <div className={styles['success-icon']}>✓</div>
            <h2>Check Your Email</h2>
            <p>
              We've sent a password reset link to <strong>{email}</strong>
            </p>
            <p className={styles['help-text']}>
              Please check your email and follow the link to reset your password.
              You'll be redirected to the password reset page in a moment.
            </p>
            <button
              onClick={() => navigate(`/reset-password?email=${encodeURIComponent(email)}`)}
              className={styles['secondary-button']}
            >
              Go to Reset Password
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

  return (
    <div className={styles['login-wrapper']}>
      <div className={styles.container}>
        <div className={styles['password-box']}>
          <div className={styles.header}>
            <h1>Reset Password</h1>
            <p>Enter your email to receive a password reset link</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {error && (
              <div className={styles['error-message']}>
                {error}
              </div>
            )}

            <div className={styles['form-group']}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.currentTarget.value);
                  setError('');
                }}
                placeholder="your.email@company.com"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={styles['login-button']}
            >
              {isLoading ? 'Sending...' : 'Send Reset Link'}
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
