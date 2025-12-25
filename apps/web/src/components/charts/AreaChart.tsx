import React from 'react';
import styles from './AreaChart.module.css';

interface DataPoint {
  label: string;
  value: number;
}

interface AreaChartProps {
  data: DataPoint[];
  height?: number;
  color?: string;
  fillOpacity?: number;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  height = 300,
  color = '#3b82f6',
  fillOpacity = 0.3,
}) => {
  if (data.length === 0) {
    return <div className={styles.empty}>No data available</div>;
  }

  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;

  const points = data.map((point, index) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - ((point.value - minValue) / range) * 100;
    return { x, y, ...point };
  });

  const linePath = points
    .map((point, index) => {
      const command = index === 0 ? 'M' : 'L';
      return `${command} ${point.x} ${point.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L 100 100 L 0 100 Z`;

  return (
    <div className={styles.container} style={{ height }}>
      <svg
        className={styles.svg}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity={fillOpacity} />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d={areaPath}
          fill="url(#areaGradient)"
        />

        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className={styles.labels}>
        {data.map((point, index) => (
          <div key={index} className={styles.label}>
            {point.label}
          </div>
        ))}
      </div>
    </div>
  );
};
