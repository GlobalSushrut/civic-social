import React from 'react';
import { Select } from '@/components/ui';

interface ExportTypeSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export const ExportTypeSelector: React.FC<ExportTypeSelectorProps> = ({ value, onChange }) => {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={[
        { value: 'csv', label: 'CSV' },
        { value: 'json', label: 'JSON' },
        { value: 'pdf', label: 'PDF' },
        { value: 'xlsx', label: 'Excel' },
      ]}
    />
  );
};
