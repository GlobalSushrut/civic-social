import React from 'react';
import styles from './BarChart.module.css';

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: DataPoint[];
  height?: number;
  horizontal?: boolean;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  height = 300,
  horizontal = false,
}) => {
  if (data.length === 0) {
    return <div className={styles.empty}>No data available</div>;
  }

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div
      className={`${styles.container} ${horizontal ? styles.horizontal : ''}`}
      style={{ height }}
    >
      {data.map((point, index) => {
        const percentage = (point.value / maxValue) * 100;
        const color = point.color || '#3b82f6';

        return (
          <div key={index} className={styles.barWrapper}>
            <div className={styles.barLabel}>{point.label}</div>
            <div className={styles.barContainer}>
              <div
                className={styles.bar}
                style={{
                  [horizontal ? 'width' : 'height']: `${percentage}%`,
                  backgroundColor: color,
                }}
              >
                <span className={styles.barValue}>{point.value}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
