import React, { useState } from 'react';
import { Card, Input, Select, Button, Checkbox } from '@/components/ui';
import styles from './MemberSearchPanel.module.css';

interface SearchFilters {
  query: string;
  role: string;
  status: string;
  joinedAfter: string;
  joinedBefore: string;
  lastActiveAfter: string;
  tags: string[];
}

interface MemberSearchPanelProps {
  onSearch: (filters: SearchFilters) => void;
  onReset: () => void;
}

export const MemberSearchPanel: React.FC<MemberSearchPanelProps> = ({
  onSearch,
  onReset,
}) => {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    role: 'all',
    status: 'all',
    joinedAfter: '',
    joinedBefore: '',
    lastActiveAfter: '',
    tags: [],
  });

  const handleSearch = () => {
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters({
      query: '',
      role: 'all',
      status: 'all',
      joinedAfter: '',
      joinedBefore: '',
      lastActiveAfter: '',
      tags: [],
    });
    onReset();
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Advanced Search</h3>

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Search Query</label>
          <Input
            value={filters.query}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            placeholder="Search by name, email, or username..."
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label}>Role</label>
            <Select
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              options={[
                { value: 'all', label: 'All Roles' },
                { value: 'owner', label: 'Owner' },
                { value: 'admin', label: 'Admin' },
                { value: 'moderator', label: 'Moderator' },
                { value: 'member', label: 'Member' },
              ]}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <Select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'active', label: 'Active' },
                { value: 'suspended', label: 'Suspended' },
                { value: 'banned', label: 'Banned' },
              ]}
            />
          </div>
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label}>Joined After</label>
            <Input
              type="date"
              value={filters.joinedAfter}
              onChange={(e) => setFilters({ ...filters, joinedAfter: e.target.value })}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Joined Before</label>
            <Input
              type="date"
              value={filters.joinedBefore}
              onChange={(e) => setFilters({ ...filters, joinedBefore: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Last Active After</label>
          <Input
            type="date"
            value={filters.lastActiveAfter}
            onChange={(e) => setFilters({ ...filters, lastActiveAfter: e.target.value })}
          />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleReset}>
            Reset
          </Button>
          <Button onClick={handleSearch}>
            Search
          </Button>
        </div>
      </div>
    </Card>
  );
};
