import React, { useState } from 'react';
import styles from './Accordion.module.css';

export interface AccordionItemProps {
  id: string;
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItemProps[];
  allowMultiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpen = [],
  className = '',
}) => {
  const [openItems, setOpenItems] = useState<string[]>(defaultOpen);

  const toggleItem = (id: string) => {
    if (allowMultiple) {
      setOpenItems((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
      );
    } else {
      setOpenItems((prev) => (prev.includes(id) ? [] : [id]));
    }
  };

  return (
    <div className={`${styles.accordion} ${className}`}>
      {items.map((item) => {
        const isOpen = openItems.includes(item.id);

        return (
          <div key={item.id} className={styles.item}>
            <button
              className={`${styles.trigger} ${isOpen ? styles.open : ''}`}
              onClick={() => toggleItem(item.id)}
              aria-expanded={isOpen}
            >
              {item.icon && <span className={styles.icon}>{item.icon}</span>}
              <span className={styles.title}>{item.title}</span>
              <span className={styles.chevron}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
            </button>
            <div className={`${styles.content} ${isOpen ? styles.contentOpen : ''}`}>
              <div className={styles.contentInner}>{item.children}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
