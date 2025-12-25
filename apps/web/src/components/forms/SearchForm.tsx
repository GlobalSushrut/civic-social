import React, { useState } from 'react';
import { Input, Select, Button } from '@/components/ui';
import styles from './SearchForm.module.css';

interface SearchFormProps {
  onSearch: (query: string, filters: any) => void;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query, { type, sortBy });
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
        className={styles.searchInput}
      />
      
      <Select
        value={type}
        onChange={(e) => setType(e.target.value)}
        options={[
          { value: 'all', label: 'All' },
          { value: 'posts', label: 'Posts' },
          { value: 'users', label: 'Users' },
          { value: 'groups', label: 'Groups' },
        ]}
        className={styles.select}
      />
      
      <Select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        options={[
          { value: 'relevance', label: 'Relevance' },
          { value: 'recent', label: 'Recent' },
          { value: 'popular', label: 'Popular' },
        ]}
        className={styles.select}
      />
      
      <Button type="submit">Search</Button>
    </form>
  );
};
