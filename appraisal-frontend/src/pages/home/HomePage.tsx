import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../routes/routeConfig';
import React from 'react';

export const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user?.role?.name) {
      const dashboardPath = getDashboardPath(user.role.name);
      navigate(dashboardPath, { replace: true });
    }
  }, [user, navigate]);

  return null;
};
