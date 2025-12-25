import React from 'react';
import styles from './GaugeChart.module.css';

interface GaugeChartProps {
  value: number;
  max?: number;
  label?: string;
  size?: number;
  color?: string;
}

export const GaugeChart: React.FC<GaugeChartProps> = ({
  value,
  max = 100,
  label,
  size = 200,
  color,
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  const angle = (percentage / 100) * 180;

  const getColor = () => {
    if (color) return color;
    if (percentage >= 80) return '#10b981';
    if (percentage >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const gaugeColor = getColor();

  return (
    <div className={styles.container} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        {/* Background arc */}
        <path
          d="M 30 170 A 80 80 0 0 1 170 170"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* Value arc */}
        <path
          d="M 30 170 A 80 80 0 0 1 170 170"
          fill="none"
          stroke={gaugeColor}
          strokeWidth="20"
          strokeLinecap="round"
          strokeDasharray={`${(angle / 180) * 251.2} 251.2`}
          style={{ transition: 'stroke-dasharray 0.5s ease' }}
        />

        {/* Center text */}
        <text
          x="100"
          y="140"
          textAnchor="middle"
          className={styles.valueText}
          fill={gaugeColor}
        >
          {value.toFixed(0)}
        </text>

        {label && (
          <text
            x="100"
            y="165"
            textAnchor="middle"
            className={styles.labelText}
            fill="#6b7280"
          >
            {label}
          </text>
        )}
      </svg>
    </div>
  );
};
