import React from 'react';
import styles from './PieChart.module.css';

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface PieChartProps {
  data: DataPoint[];
  size?: number;
  showLegend?: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const PieChart: React.FC<PieChartProps> = ({
  data,
  size = 200,
  showLegend = true,
}) => {
  if (data.length === 0) {
    return <div className={styles.empty}>No data available</div>;
  }

  const total = data.reduce((sum, point) => sum + point.value, 0);
  let currentAngle = 0;

  const slices = data.map((point, index) => {
    const percentage = (point.value / total) * 100;
    const angle = (point.value / total) * 360;
    const startAngle = currentAngle;
    currentAngle += angle;

    const color = point.color || COLORS[index % COLORS.length];

    return {
      ...point,
      percentage,
      angle,
      startAngle,
      color,
    };
  });

  const createSlicePath = (startAngle: number, angle: number) => {
    const start = polarToCartesian(100, 100, 90, startAngle);
    const end = polarToCartesian(100, 100, 90, startAngle + angle);
    const largeArc = angle > 180 ? 1 : 0;

    return [
      `M 100 100`,
      `L ${start.x} ${start.y}`,
      `A 90 90 0 ${largeArc} 1 ${end.x} ${end.y}`,
      `Z`,
    ].join(' ');
  };

  const polarToCartesian = (
    centerX: number,
    centerY: number,
    radius: number,
    angle: number,
  ) => {
    const angleInRadians = ((angle - 90) * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  return (
    <div className={styles.container}>
      <svg width={size} height={size} viewBox="0 0 200 200">
        {slices.map((slice, index) => (
          <path
            key={index}
            d={createSlicePath(slice.startAngle, slice.angle)}
            fill={slice.color}
            className={styles.slice}
          />
        ))}
      </svg>

      {showLegend && (
        <div className={styles.legend}>
          {slices.map((slice, index) => (
            <div key={index} className={styles.legendItem}>
              <div
                className={styles.legendColor}
                style={{ backgroundColor: slice.color }}
              />
              <span className={styles.legendLabel}>{slice.label}</span>
              <span className={styles.legendValue}>
                {slice.percentage.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
