import React from 'react';
import styles from './MobileMenu.module.css';

interface MenuItem {
  label: string;
  icon?: string;
  onClick: () => void;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  items: MenuItem[];
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose, items }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className={styles.overlay} onClick={onClose} />
      <div className={styles.menu}>
        <div className={styles.header}>
          <h2>Menu</h2>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>
        <nav className={styles.nav}>
          {items.map((item, index) => (
            <button
              key={index}
              className={styles.item}
              onClick={() => {
                item.onClick();
                onClose();
              }}
            >
              {item.icon && <span className={styles.icon}>{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
};
