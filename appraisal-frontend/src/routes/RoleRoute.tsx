import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

interface RoleRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

/**
 * RoleRoute Component
 * Protects routes based on user role
 * Redirects to home if user doesn't have required role
 */
export const RoleRoute: React.FC<RoleRouteProps> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  console.log('🔐 RoleRoute check:', { isAuthenticated, userRole: user?.role?.name, allowedRoles, isLoading });

  // Show nothing while checking authentication
  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    console.warn('⚠️ Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // Check if user has required role
  const userRole = user?.role?.name?.toUpperCase().replace(/-/g, '_');
  
  // Backward compatibility: treat 'manager' role as 'VICE_CHANCELLOR' for existing users
  let normalizedRole = userRole;
  if (userRole === 'MANAGER') {
    normalizedRole = 'VICE_CHANCELLOR';
  }
  
  if (!normalizedRole || !allowedRoles.includes(normalizedRole)) {
    console.warn('⚠️ User role not allowed:', { userRole, normalizedRole, allowedRoles });
    return <Navigate to="/" replace />;
  }

  console.log('✅ Access granted to role:', normalizedRole);

  // Render protected content
  return <>{children}</>;
};
