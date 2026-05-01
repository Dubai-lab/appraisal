import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogin } from '../../api/hooks/useAuthApi';
import { useAuth } from '../../hooks/useAuth';
import { useI18n } from '../../hooks/useI18n';
import styles from './auth.module.css';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const loginMutation = useLogin();
  const { t } = useI18n();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = t('auth.emailRequired');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t('auth.invalidEmail');
    }

    if (!formData.password) {
      newErrors.password = t('auth.passwordRequired');
    } else if (formData.password.length < 6) {
      newErrors.password = t('auth.passwordMinLength');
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

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await loginMutation.mutateAsync({
        email: formData.email,
        password: formData.password,
      });

      console.log('✅ Login response:', response);

      // Store token and user data
      if (response.user && response.token) {
        console.log('📝 Storing user data:', response.user);
        login(response.user, response.token);
        
        // Get the role and build dashboard path
        const role = response.user.role?.name;
        console.log('🔍 User role:', role);
        
        if (!role) {
          console.error('❌ No role found in user object');
          setErrors({ submit: t('auth.roleNotFound') });
          setIsLoading(false);
          return;
        }

        const dashboardPath = `/${role.toLowerCase()}`;
        console.log('🔄 Navigating to dashboard:', dashboardPath);
        
        // Use a small delay to ensure state is updated before navigation
        setTimeout(() => {
          navigate(dashboardPath, { replace: true });
        }, 100);
      } else {
        console.error('❌ Missing user or token in response:', { user: response.user, token: response.token });
        setErrors({ submit: t('auth.invalidResponse') });
        setIsLoading(false);
      }
    } catch (error: unknown) {
      console.error('❌ Login error caught:', error);
      let errorMessage = t('auth.loginFailed');

      // Handle Axios error
      if (error && typeof error === 'object' && 'response' in error) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const axiosError = error as any;
        console.error('📋 Axios error details:', {
          status: axiosError.response?.status,
          message: axiosError.response?.data?.message,
          error: axiosError.response?.data?.error,
        });
        errorMessage =
          axiosError.response?.data?.message ||
          axiosError.response?.data?.error ||
          t('auth.loginFailed');
      } else if (error instanceof Error) {
        console.error('🔴 Standard error:', error.message);
        errorMessage = error.message;
      }

      console.error('🚨 Final error message:', errorMessage);
      setErrors({ submit: errorMessage });
      setIsLoading(false);
    }
  };

  return (
    <div className={styles['login-wrapper']}>
      <div className={styles.container}>
      <div className={styles['login-box']}>
        <div className={styles.header}>
          <img src="/logo.png" alt="UNILAK Logo" style={{ width: '150px', height: 'auto', marginBottom: '1rem' }} />
          <h1>{t('auth.title')}</h1>
          <p>{t('auth.description')}</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {errors.submit && (
            <div className={styles['error-message']}>
              {errors.submit}
            </div>
          )}

          <div className={styles['form-group']}>
            <label htmlFor="email">{t('auth.email')}</label>
            <input
              id="email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder={t('auth.emailPlaceholder')}
              disabled={isLoading}
              className={errors.email ? styles['input-error'] : ''}
            />
            {errors.email && (
              <span className={styles['field-error']}>{errors.email}</span>
            )}
          </div>

          <div className={styles['form-group']}>
            <label htmlFor="password">{t('auth.password')}</label>
            <input
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={t('auth.passwordPlaceholder')}
              disabled={isLoading}
              className={errors.password ? styles['input-error'] : ''}
            />
            {errors.password && (
              <span className={styles['field-error']}>{errors.password}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={styles['login-button']}
          >
            {isLoading ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>

        <div className={styles.footer}>
          <a href="/forgot-password">{t('auth.forgotPassword')}</a>
        </div>
      </div>

      <div className={styles['info-panel']} style={{ backgroundImage: 'url(/web.png)', backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className={styles['info-content']} style={{ color: '#ffffffff' }}>
          <h2>{t('auth.welcomeBack')}</h2>
          <p>
            {t('auth.welcomeDesc')}
          </p>
          <ul className={styles.features}>
            <li>📊 <strong>{t('auth.trackPerformance')}</strong></li>
            <li>🎯 <strong>{t('auth.setManageGoals')}</strong></li>
            <li>📝 <strong>{t('auth.submitReviews')}</strong></li>
            <li>📈 <strong>{t('auth.viewAnalytics')}</strong></li>
          </ul>
        </div>
      </div>

      {/* Floating Help Icons */}
      <div className={styles['floating-icons']}>
        <a
          href="https://wa.me/250791376936" 
          target="_blank"
          rel="noopener noreferrer"
          className={styles['floating-icon']} 
          title="WhatsApp Support"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a6.963 6.963 0 00-6.961 6.961c0 1.869.672 3.674 1.888 5.115l-2.01 5.841 5.973-1.857c1.542 1.053 3.404 1.61 5.371 1.61 6.635 0 12.039-5.404 12.039-12.039 0-3.213-1.253-6.23-3.53-8.502-2.277-2.273-5.294-3.527-8.507-3.527m7.065 15.718c-1.298.756-2.865 1.158-4.515 1.158-2.33 0-4.476-.867-6.081-2.431l-.434-.352-4.482 1.395 1.421-4.129-.271-.431C3.896 15.95 3.163 13.687 3.163 12.029 3.163 5.394 8.557 0 15.192 0c1.842 0 3.632.427 5.307 1.268 1.675.842 3.168 2.048 4.347 3.43 2.356 2.759 3.654 6.404 3.654 10.281 0 6.635-5.404 12.039-12.039 12.039z"/>
          </svg>
        </a>
        <a
          href="#help"
          onClick={() => alert(t('auth.helpMessage'))}
          className={styles['floating-icon']}
          title="Help"
        >
          ?
        </a>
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
