import React from 'react';
import styles from './DonutChart.module.css';

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface DonutChartProps {
  data: DataPoint[];
  size?: number;
  innerRadius?: number;
  showLegend?: boolean;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  size = 200,
  innerRadius = 60,
  showLegend = true,
}) => {
  if (data.length === 0) {
    return <div className={styles.empty}>No data available</div>;
  }

  const total = data.reduce((sum, point) => sum + point.value, 0);
  const radius = 90;
  const center = 100;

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

  const createArcPath = (startAngle: number, angle: number, outerRadius: number, innerRadius: number) => {
    const start = polarToCartesian(center, center, outerRadius, startAngle);
    const end = polarToCartesian(center, center, outerRadius, startAngle + angle);
    const innerStart = polarToCartesian(center, center, innerRadius, startAngle + angle);
    const innerEnd = polarToCartesian(center, center, innerRadius, startAngle);
    const largeArc = angle > 180 ? 1 : 0;

    return [
      `M ${start.x} ${start.y}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${end.x} ${end.y}`,
      `L ${innerStart.x} ${innerStart.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${innerEnd.x} ${innerEnd.y}`,
      `Z`,
    ].join(' ');
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angle: number) => {
    const angleInRadians = ((angle - 90) * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  return (
    <div className={styles.container}>
      <div className={styles.chartWrapper}>
        <svg width={size} height={size} viewBox="0 0 200 200">
          {slices.map((slice, index) => (
            <path
              key={index}
              d={createArcPath(slice.startAngle, slice.angle, radius, innerRadius)}
              fill={slice.color}
              className={styles.slice}
            />
          ))}
          
          <text
            x={center}
            y={center}
            textAnchor="middle"
            dominantBaseline="middle"
            className={styles.centerText}
          >
            {total.toLocaleString()}
          </text>
        </svg>
      </div>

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
