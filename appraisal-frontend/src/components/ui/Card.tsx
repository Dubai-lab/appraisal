/**
 * Card.tsx
 * Reusable Card component for displaying content
 */

import React from 'react';
import styles from '../../styles/components/card.module.css';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'elevated' | 'flat' | 'outlined';
  padding?: 'sm' | 'md' | 'lg';
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  onClick,
  variant = 'elevated',
  padding = 'md',
  style,
}) => {
  const variantClass = styles[`card${variant.charAt(0).toUpperCase()}${variant.slice(1)}`] ||
    styles.cardElevated;
  const paddingClass = styles[`padding${padding.toUpperCase()}`] || styles.paddingMd;
  const combinedStyle: React.CSSProperties | undefined = onClick ? { cursor: 'pointer', ...(style || {}) } : style;

  return (
    <div
      className={`${styles.card} ${variantClass} ${paddingClass} ${className || ''}`}
      onClick={onClick}
      style={combinedStyle}
    >
      {children}
    </div>
  );
};

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export const CardHeader: React.FC<CardHeaderProps> = ({ children, className }) => (
  <div className={`${styles.cardHeader} ${className || ''}`}>{children}</div>
);

interface CardBodyProps {
  children: React.ReactNode;
  className?: string;
}

export const CardBody: React.FC<CardBodyProps> = ({ children, className }) => (
  <div className={`${styles.cardBody} ${className || ''}`}>{children}</div>
);

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export const CardFooter: React.FC<CardFooterProps> = ({ children, className }) => (
  <div className={`${styles.cardFooter} ${className || ''}`}>{children}</div>
);
