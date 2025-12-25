import React, { useState } from 'react';
import { Card, Select, Input, Button } from '@/components/ui';
import styles from './FilterBuilder.module.css';

interface Filter {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface FilterBuilderProps {
  onApply: (filters: Filter[]) => void;
  onClear: () => void;
}

export const FilterBuilder: React.FC<FilterBuilderProps> = ({ onApply, onClear }) => {
  const [filters, setFilters] = useState<Filter[]>([
    { id: '1', field: 'role', operator: 'equals', value: '' },
  ]);

  const addFilter = () => {
    setFilters([
      ...filters,
      { id: Date.now().toString(), field: 'role', operator: 'equals', value: '' },
    ]);
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter(f => f.id !== id));
  };

  const updateFilter = (id: string, updates: Partial<Filter>) => {
    setFilters(filters.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Filter Members</h3>

      <div className={styles.filters}>
        {filters.map((filter) => (
          <div key={filter.id} className={styles.filterRow}>
            <Select
              value={filter.field}
              onChange={(e) => updateFilter(filter.id, { field: e.target.value })}
              options={[
                { value: 'role', label: 'Role' },
                { value: 'status', label: 'Status' },
                { value: 'joinedAt', label: 'Join Date' },
                { value: 'lastActive', label: 'Last Active' },
              ]}
              className={styles.select}
            />
            <Select
              value={filter.operator}
              onChange={(e) => updateFilter(filter.id, { operator: e.target.value })}
              options={[
                { value: 'equals', label: 'Equals' },
                { value: 'not_equals', label: 'Not Equals' },
                { value: 'contains', label: 'Contains' },
                { value: 'greater_than', label: 'Greater Than' },
                { value: 'less_than', label: 'Less Than' },
              ]}
              className={styles.select}
            />
            <Input
              value={filter.value}
              onChange={(e) => updateFilter(filter.id, { value: e.target.value })}
              placeholder="Value"
              className={styles.input}
            />
            <Button
              size="sm"
              variant="danger"
              onClick={() => removeFilter(filter.id)}
            >
              ×
            </Button>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <Button variant="secondary" size="sm" onClick={addFilter}>
          + Add Filter
        </Button>
        <div className={styles.rightActions}>
          <Button variant="secondary" onClick={onClear}>
            Clear
          </Button>
          <Button onClick={() => onApply(filters)}>
            Apply Filters
          </Button>
        </div>
      </div>
    </Card>
  );
};
