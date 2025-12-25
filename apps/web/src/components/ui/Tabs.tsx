import React, { useState } from 'react';
import styles from './Tabs.module.css';

export interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  variant?: 'line' | 'pills';
  fullWidth?: boolean;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  defaultTab,
  onChange,
  variant = 'line',
  fullWidth = false,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const handleTabClick = (tabId: string, disabled?: boolean) => {
    if (disabled) return;
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  const tabListClasses = [
    styles.tabList,
    styles[variant],
    fullWidth && styles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={styles.tabs}>
      <div className={tabListClasses} role="tablist">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const tabClasses = [
            styles.tab,
            isActive && styles.active,
            tab.disabled && styles.disabled,
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={tab.id}
              className={tabClasses}
              onClick={() => handleTabClick(tab.id, tab.disabled)}
              role="tab"
              aria-selected={isActive}
              aria-disabled={tab.disabled}
              disabled={tab.disabled}
            >
              {tab.icon && <span className={styles.icon}>{tab.icon}</span>}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export interface TabPanelProps {
  children: React.ReactNode;
  tabId: string;
  activeTab: string;
  className?: string;
}

export const TabPanel: React.FC<TabPanelProps> = ({
  children,
  tabId,
  activeTab,
  className = '',
}) => {
  if (tabId !== activeTab) return null;

  return (
    <div className={`${styles.panel} ${className}`} role="tabpanel">
      {children}
    </div>
  );
};
