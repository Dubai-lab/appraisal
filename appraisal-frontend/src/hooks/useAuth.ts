/**
 * useAuth Hook
 * Custom hook to access auth context
 */

import { useAuthContext } from '../context/AuthContext';

export const useAuth = () => {
  return useAuthContext();
};
