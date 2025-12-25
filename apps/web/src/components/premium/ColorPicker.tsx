import React, { useState } from 'react';
import { Card, Input, Button } from '@/components/ui';
import styles from './ColorPicker.module.css';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
}

const PRESET_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
];

export const ColorPicker: React.FC<ColorPickerProps> = ({ label, value, onChange }) => {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <Card className={styles.container}>
      <label className={styles.label}>{label}</label>
      
      <div className={styles.controls}>
        <div
          className={styles.preview}
          style={{ backgroundColor: value }}
          onClick={() => setShowPicker(!showPicker)}
        />
        
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          className={styles.input}
        />
        
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={styles.nativePicker}
        />
      </div>

      {showPicker && (
        <div className={styles.presets}>
          <div className={styles.presetsLabel}>Presets:</div>
          <div className={styles.presetsGrid}>
            {PRESET_COLORS.map((color) => (
              <button
                key={color}
                className={styles.presetButton}
                style={{ backgroundColor: color }}
                onClick={() => {
                  onChange(color);
                  setShowPicker(false);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </Card>
  );
};
