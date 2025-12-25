"use client";
import { useState } from 'react';
import { BottomSheet, BottomSheetBody, BottomSheetFooter } from '@/components/layers/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import styles from './FilterBar.module.css';

const CATEGORIES = [
  { value: 'road', label: 'Road', icon: '🚧' },
  { value: 'power', label: 'Power', icon: '⚡' },
  { value: 'water', label: 'Water', icon: '🚰' },
  { value: 'fire', label: 'Fire', icon: '🔥' },
  { value: 'health', label: 'Health', icon: '🏥' },
  { value: 'safety', label: 'Safety', icon: '⚠️' },
  { value: 'other', label: 'Other', icon: '📌' },
];

const PRIORITIES = [
  { value: 'low', label: 'Low', color: 'success' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'high', label: 'High', color: 'danger' },
  { value: 'urgent', label: 'Urgent', color: 'danger' },
];

const SORT_OPTIONS = [
  { value: 'closest', label: 'Closest' },
  { value: 'newest', label: 'Newest' },
  { value: 'most_confirmed', label: 'Most Confirmed' },
];

export type Filters = {
  category: string | null;
  priority: 'low' | 'medium' | 'high' | 'urgent' | null;
  verifiedOnly: boolean;
  sort: 'closest' | 'newest' | 'most_confirmed';
};

export default function FilterBar({ onChange }: { onChange?: (f: Filters) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    category: null,
    priority: null,
    verifiedOnly: false,
    sort: 'closest',
  });

  function update(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    onChange?.(next);
  }

  const activeFilterCount = [
    filters.category,
    filters.priority,
    filters.verifiedOnly,
  ].filter(Boolean).length;

  const handleApply = () => {
    setIsOpen(false);
  };

  const handleClear = () => {
    const cleared = {
      category: null,
      priority: null,
      verifiedOnly: false,
      sort: 'closest' as const,
    };
    setFilters(cleared);
    onChange?.(cleared);
  };

  return (
    <>
      <div className={styles.filterBar}>
        <Button
          variant="secondary"
          onClick={() => setIsOpen(true)}
          icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V4z" />
            </svg>
          }
        >
          Filters
          {activeFilterCount > 0 && (
            <Badge variant="danger" size="sm">
              {activeFilterCount}
            </Badge>
          )}
        </Button>

        <Select
          options={SORT_OPTIONS}
          value={filters.sort}
          onChange={(e) => update({ sort: e.target.value as Filters['sort'] })}
          className={styles.sortSelect}
        />
      </div>

      <BottomSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Filter Issues"
        height="auto"
      >
        <BottomSheetBody>
          <div className={styles.filterSection}>
            <h4 className={styles.sectionTitle}>Category</h4>
            <div className={styles.chipGrid}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  className={`${styles.chip} ${filters.category === cat.value ? styles.chipActive : ''}`}
                  onClick={() => update({ category: filters.category === cat.value ? null : cat.value })}
                >
                  <span className={styles.chipIcon}>{cat.icon}</span>
                  <span className={styles.chipLabel}>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterSection}>
            <h4 className={styles.sectionTitle}>Priority</h4>
            <div className={styles.chipGrid}>
              {PRIORITIES.map((pri) => (
                <button
                  key={pri.value}
                  className={`${styles.chip} ${filters.priority === pri.value ? styles.chipActive : ''}`}
                  onClick={() => update({ priority: filters.priority === pri.value ? null : pri.value as any })}
                >
                  <span className={styles.chipLabel}>{pri.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.filterSection}>
            <Checkbox
              label="Show only verified issues"
              checked={filters.verifiedOnly}
              onChange={(e) => update({ verifiedOnly: e.target.checked })}
            />
          </div>
        </BottomSheetBody>

        <BottomSheetFooter>
          <div className={styles.footerActions}>
            <Button variant="ghost" onClick={handleClear}>
              Clear All
            </Button>
            <Button onClick={handleApply}>
              Apply Filters
            </Button>
          </div>
        </BottomSheetFooter>
      </BottomSheet>
    </>
  );
}
