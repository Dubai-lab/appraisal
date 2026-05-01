/**
 * SlideNav Component
 * Navigation component for switching between different user types
 * Supports horizontal and vertical layouts with visual indication of active selection
 */

import styles from './SlideNav.module.css';

export interface SlideNavOption {
  id: string;
  label: string;
  icon?: string;
  description?: string;
}

interface SlideNavProps {
  options: SlideNavOption[];
  activeId: string;
  onSelect: (id: string) => void;
  variant?: 'pills' | 'underline' | 'cards' | 'vertical';
}

export const SlideNav = ({
  options,
  activeId,
  onSelect,
  variant = 'pills',
}: SlideNavProps) => {
  return (
    <div className={`${styles.slideNav} ${styles[`variant-${variant}`]}`}>
      <div className={styles.navContainer}>
        {options.map((option) => (
          <button
            key={option.id}
            className={`${styles.navItem} ${activeId === option.id ? styles.active : ''}`}
            onClick={() => onSelect(option.id)}
            type="button"
          >
            <div className={styles.navItemContent}>
              {option.icon && <span className={styles.icon}>{option.icon}</span>}
              <div className={styles.labelContainer}>
                <span className={styles.label}>{option.label}</span>
                {option.description && (
                  <span className={styles.description}>{option.description}</span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
