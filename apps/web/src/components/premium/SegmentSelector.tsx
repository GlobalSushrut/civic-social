import React from 'react';
import { Select } from '@/components/ui';

interface SegmentSelectorProps {
  value: string;
  onChange: (value: string) => void;
  segments: Array<{ id: string; name: string }>;
}

export const SegmentSelector: React.FC<SegmentSelectorProps> = ({
  value,
  onChange,
  segments,
}) => {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={[
        { value: 'all', label: 'All Members' },
        ...segments.map(s => ({ value: s.id, label: s.name })),
      ]}
    />
  );
};
