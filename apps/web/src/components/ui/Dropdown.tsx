import React, { useState, useRef, useEffect } from 'react';
import styles from './Dropdown.module.css';

interface DropdownItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  items?: DropdownItem[];
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  onSelect: (value: string) => void;
  position?: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right';
}

export const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  items,
  onSelect,
  position = 'bottom-left',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setOpenSubmenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (value: string) => {
    onSelect(value);
    setIsOpen(false);
    setOpenSubmenu(null);
  };

  const renderItems = (items: DropdownItem[], isSubmenu = false) => (
    <div className={`${styles.menu} ${isSubmenu ? styles.submenu : ''}`}>
      {items.map((item) => (
        <div key={item.value} className={styles.itemWrapper}>
          <button
            className={`${styles.item} ${item.disabled ? styles.disabled : ''}`}
            onClick={() => {
              if (item.items) {
                setOpenSubmenu(openSubmenu === item.value ? null : item.value);
              } else if (!item.disabled) {
                handleSelect(item.value);
              }
            }}
            disabled={item.disabled}
          >
            {item.icon && <span className={styles.icon}>{item.icon}</span>}
            <span className={styles.label}>{item.label}</span>
            {item.items && <span className={styles.arrow}>›</span>}
          </button>
          {item.items && openSubmenu === item.value && renderItems(item.items, true)}
        </div>
      ))}
    </div>
  );

  return (
    <div ref={dropdownRef} className={styles.dropdown}>
      <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>
      {isOpen && <div className={`${styles.menuContainer} ${styles[position]}`}>{renderItems(items)}</div>}
    </div>
  );
};
