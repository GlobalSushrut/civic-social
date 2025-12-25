import React from 'react';
import { Checkbox } from '@/components/ui';
import styles from './ScopeSelector.module.css';

interface ScopeSelectorProps {
  selected: string[];
  onChange: (scopes: string[]) => void;
}

const AVAILABLE_SCOPES = [
  { value: 'read:members', label: 'Read Members' },
  { value: 'write:members', label: 'Write Members' },
  { value: 'read:posts', label: 'Read Posts' },
  { value: 'write:posts', label: 'Write Posts' },
  { value: 'read:analytics', label: 'Read Analytics' },
];

export const ScopeSelector: React.FC<ScopeSelectorProps> = ({ selected, onChange }) => {
  const toggleScope = (scope: string) => {
    if (selected.includes(scope)) {
      onChange(selected.filter(s => s !== scope));
    } else {
      onChange([...selected, scope]);
    }
  };

  return (
    <div className={styles.container}>
      <h4>API Scopes</h4>
      <div className={styles.scopes}>
        {AVAILABLE_SCOPES.map(scope => (
          <Checkbox
            key={scope.value}
            checked={selected.includes(scope.value)}
            onChange={() => toggleScope(scope.value)}
            label={scope.label}
          />
        ))}
      </div>
    </div>
  );
};
