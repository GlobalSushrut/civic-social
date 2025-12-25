import React, { useState } from 'react';
import styles from './MobileSearch.module.css';

interface MobileSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
}

export const MobileSearch: React.FC<MobileSearchProps> = ({
  onSearch,
  placeholder = 'Search...',
}) => {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className={`${styles.container} ${isExpanded ? styles.expanded : ''}`}>
      <button
        className={styles.searchButton}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        🔍
      </button>

      {isExpanded && (
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className={styles.input}
            autoFocus
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className={styles.clearButton}
            >
              ×
            </button>
          )}
        </form>
      )}
    </div>
  );
};
