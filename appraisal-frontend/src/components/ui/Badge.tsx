/**
 * Badge.tsx
 * Reusable Badge component for status/tags/labels
 */

import React from 'react';
import styles from '../../styles/components/badge.module.css';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'success' | 'error' | 'warning';
  size?: 'sm' | 'md';
  className?: string;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className,
  icon,
}) => {
  const sizeClass = styles[`badge${size.toUpperCase()}`] || styles.badgeMd;
  const variantClass = styles[`badge${variant.charAt(0).toUpperCase()}${variant.slice(1)}`] ||
    styles.badgePrimary;

  return (
    <span className={`${styles.badge} ${variantClass} ${sizeClass} ${className || ''}`}>
      {icon && <span className={styles.badgeIcon}>{icon}</span>}
      {children}
    </span>
  );
};

/**
 * Status Badge - for common status types
 */
export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className,
}) => {
  const statusUpper = status?.toUpperCase();

  const variantMap: Record<string, 'success' | 'error' | 'warning' | 'primary'> = {
    ACTIVE: 'success',
    INACTIVE: 'error',
    PENDING: 'warning',
    COMPLETED: 'success',
    SUBMITTED: 'primary',
    REJECTED: 'error',
    APPROVED: 'success',
  };

  const variant = variantMap[statusUpper] || 'primary';
  const iconMap: Record<string, string> = {
    ACTIVE: '✓',
    INACTIVE: '✗',
    PENDING: '⏳',
    COMPLETED: '✓',
    SUBMITTED: '📤',
    REJECTED: '✗',
    APPROVED: '✓',
  };

  const icon = iconMap[statusUpper];

  return (
    <Badge variant={variant} className={className} icon={icon}>
      {statusUpper}
    </Badge>
  );
};

/**
 * Role Badge - for user roles
 */
export const RoleBadge: React.FC<{ role: string; className?: string }> = ({
  role,
  className,
}) => {
  const roleUpper = role?.toUpperCase();

  const variantMap: Record<string, 'primary' | 'success' | 'error' | 'warning'> = {
    ADMIN: 'error',
    HR: 'primary',
    MANAGER: 'warning',
    EMPLOYEE: 'success',
  };

  const variant = variantMap[roleUpper] || 'primary';

  return (
    <Badge variant={variant} className={className}>
      {roleUpper}
    </Badge>
  );
};
