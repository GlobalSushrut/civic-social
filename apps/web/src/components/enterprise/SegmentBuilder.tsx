import React, { useState } from 'react';
import { Card, Button, Input, Select } from '@/components/ui';
import styles from './SegmentBuilder.module.css';

interface Filter {
  id: string;
  field: string;
  operator: string;
  value: string;
}

interface SegmentBuilderProps {
  onSave: (segment: { name: string; description: string; filters: Filter[] }) => void;
  onCancel: () => void;
}

export const SegmentBuilder: React.FC<SegmentBuilderProps> = ({
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [filters, setFilters] = useState<Filter[]>([
    { id: '1', field: 'role', operator: 'equals', value: '' },
  ]);

  const fieldOptions = [
    { value: 'role', label: 'Role' },
    { value: 'status', label: 'Status' },
    { value: 'joinedAt', label: 'Joined Date' },
    { value: 'lastActive', label: 'Last Active' },
  ];

  const operatorOptions = [
    { value: 'equals', label: 'Equals' },
    { value: 'not_equals', label: 'Not Equals' },
    { value: 'contains', label: 'Contains' },
    { value: 'greater_than', label: 'Greater Than' },
    { value: 'less_than', label: 'Less Than' },
  ];

  const addFilter = () => {
    setFilters([
      ...filters,
      { id: Date.now().toString(), field: 'role', operator: 'equals', value: '' },
    ]);
  };

  const removeFilter = (id: string) => {
    setFilters(filters.filter((f) => f.id !== id));
  };

  const updateFilter = (id: string, key: keyof Filter, value: string) => {
    setFilters(
      filters.map((f) => (f.id === id ? { ...f, [key]: value } : f)),
    );
  };

  const handleSave = () => {
    onSave({ name, description, filters });
  };

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Create Member Segment</h3>
        <p className={styles.subtitle}>
          Define filters to create a dynamic segment of members
        </p>
      </div>

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Segment Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Active Moderators"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Description</label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe this segment..."
          />
        </div>

        <div className={styles.filtersSection}>
          <div className={styles.filtersHeader}>
            <label className={styles.label}>Filters</label>
            <Button size="sm" variant="secondary" onClick={addFilter}>
              + Add Filter
            </Button>
          </div>

          <div className={styles.filtersList}>
            {filters.map((filter, index) => (
              <div key={filter.id} className={styles.filterRow}>
                {index > 0 && <div className={styles.andLabel}>AND</div>}

                <div className={styles.filterInputs}>
                  <Select
                    value={filter.field}
                    onChange={(e) => updateFilter(filter.id, 'field', e.target.value)}
                    options={fieldOptions}
                    className={styles.filterSelect}
                  />

                  <Select
                    value={filter.operator}
                    onChange={(e) =>
                      updateFilter(filter.id, 'operator', e.target.value)
                    }
                    options={operatorOptions}
                    className={styles.filterSelect}
                  />

                  <Input
                    value={filter.value}
                    onChange={(e) => updateFilter(filter.id, 'value', e.target.value)}
                    placeholder="Value"
                    className={styles.filterInput}
                  />

                  {filters.length > 1 && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => removeFilter(filter.id)}
                    >
                      ×
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.preview}>
          <div className={styles.previewLabel}>Preview</div>
          <div className={styles.previewText}>
            Members where{' '}
            {filters.map((f, i) => (
              <span key={f.id}>
                {i > 0 && ' AND '}
                <strong>{f.field}</strong> {f.operator} <strong>{f.value || '...'}</strong>
              </span>
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!name || filters.some((f) => !f.value)}>
            Create Segment
          </Button>
        </div>
      </div>
    </Card>
  );
};
