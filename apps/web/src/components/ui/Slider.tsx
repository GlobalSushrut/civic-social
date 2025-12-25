import React, { useState, useRef, useEffect } from 'react';
import styles from './Slider.module.css';

interface SliderProps {
  value: number | [number, number];
  onChange: (value: number | [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  marks?: { value: number; label: string }[];
  disabled?: boolean;
  showValue?: boolean;
}

export const Slider: React.FC<SliderProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  marks,
  disabled = false,
  showValue = false,
}) => {
  const isRange = Array.isArray(value);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState<'start' | 'end' | null>(null);

  const getPercentage = (val: number) => {
    return ((val - min) / (max - min)) * 100;
  };

  const getValueFromPosition = (clientX: number) => {
    if (!sliderRef.current) return min;
    const rect = sliderRef.current.getBoundingClientRect();
    const percentage = (clientX - rect.left) / rect.width;
    const rawValue = min + percentage * (max - min);
    return Math.round(rawValue / step) * step;
  };

  const handleMouseDown = (type: 'start' | 'end') => {
    if (disabled) return;
    setIsDragging(type);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || disabled) return;

    const newValue = Math.max(min, Math.min(max, getValueFromPosition(e.clientX)));

    if (isRange) {
      const [start, end] = value as [number, number];
      if (isDragging === 'start') {
        onChange([Math.min(newValue, end), end]);
      } else {
        onChange([start, Math.max(newValue, start)]);
      }
    } else {
      onChange(newValue);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const startValue = isRange ? (value as [number, number])[0] : min;
  const endValue = isRange ? (value as [number, number])[1] : (value as number);

  return (
    <div className={`${styles.sliderContainer} ${disabled ? styles.disabled : ''}`}>
      <div ref={sliderRef} className={styles.slider}>
        <div className={styles.track} />
        <div
          className={styles.range}
          style={{
            left: `${getPercentage(startValue)}%`,
            width: `${getPercentage(endValue) - getPercentage(startValue)}%`,
          }}
        />

        {marks && (
          <div className={styles.marks}>
            {marks.map((mark) => (
              <div
                key={mark.value}
                className={styles.mark}
                style={{ left: `${getPercentage(mark.value)}%` }}
              >
                <div className={styles.markDot} />
                <div className={styles.markLabel}>{mark.label}</div>
              </div>
            ))}
          </div>
        )}

        {isRange && (
          <div
            className={styles.thumb}
            style={{ left: `${getPercentage(startValue)}%` }}
            onMouseDown={() => handleMouseDown('start')}
          >
            {showValue && <div className={styles.tooltip}>{startValue}</div>}
          </div>
        )}

        <div
          className={styles.thumb}
          style={{ left: `${getPercentage(endValue)}%` }}
          onMouseDown={() => handleMouseDown('end')}
        >
          {showValue && <div className={styles.tooltip}>{endValue}</div>}
        </div>
      </div>
    </div>
  );
};
