import React from 'react';
import { Avatar } from '@/components/ui';
import styles from './MobileNav.module.css';

interface MobileNavProps {
  user?: {
    name: string;
    avatar?: string;
  };
  onMenuClick: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ user, onMenuClick }) => {
  return (
    <nav className={styles.nav}>
      <button className={styles.menuButton} onClick={onMenuClick}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M3 12h18M3 6h18M3 18h18" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      </button>
      
      <div className={styles.logo}>App</div>
      
      {user && <Avatar name={user.name} src={user.avatar} size="sm" />}
    </nav>
  );
};
