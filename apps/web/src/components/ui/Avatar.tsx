import React from 'react';
import styles from './Avatar.module.css';

export interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  badge?: React.ReactNode;
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name,
  size = 'md',
  badge,
  status,
  className = '',
}) => {
  const classNames = [styles.avatar, styles[size], className].filter(Boolean).join(' ');

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className={styles.wrapper}>
      <div className={classNames}>
        {src ? (
          <img src={src} alt={alt || name || 'Avatar'} className={styles.image} />
        ) : name ? (
          <span className={styles.initials}>{getInitials(name)}</span>
        ) : (
          <svg className={styles.placeholder} viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
        )}
      </div>
      
      {status && (
        <span className={`${styles.status} ${styles[`status-${status}`]}`} />
      )}
      
      {badge && <span className={styles.badge}>{badge}</span>}
    </div>
  );
};
