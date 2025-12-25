import React from 'react';
import styles from './RadarChart.module.css';

interface RadarDataPoint {
  label: string;
  value: number;
}

interface RadarChartProps {
  data: RadarDataPoint[];
  size?: number;
  color?: string;
}

export const RadarChart: React.FC<RadarChartProps> = ({
  data,
  size = 300,
  color = '#3b82f6',
}) => {
  const center = size / 2;
  const radius = (size / 2) * 0.8;
  const levels = 5;

  const angleStep = (2 * Math.PI) / data.length;

  const getPoint = (value: number, index: number) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const dataPath = data
    .map((point, index) => {
      const { x, y } = getPoint(point.value, index);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ') + ' Z';

  return (
    <div className={styles.container}>
      <svg width={size} height={size} className={styles.svg}>
        {/* Grid levels */}
        {Array.from({ length: levels }).map((_, i) => {
          const levelRadius = ((i + 1) / levels) * radius;
          const points = data.map((_, index) => {
            const angle = index * angleStep - Math.PI / 2;
            return {
              x: center + levelRadius * Math.cos(angle),
              y: center + levelRadius * Math.sin(angle),
            };
          });
          
          const path = points.map((p, j) => 
            `${j === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
          ).join(' ') + ' Z';

          return (
            <path
              key={i}
              d={path}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {data.map((_, index) => {
          const { x, y } = getPoint(100, index);
          return (
            <line
              key={index}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#e5e7eb"
              strokeWidth="1"
            />
          );
        })}

        {/* Data area */}
        <path
          d={dataPath}
          fill={color}
          fillOpacity="0.3"
          stroke={color}
          strokeWidth="2"
        />

        {/* Data points */}
        {data.map((point, index) => {
          const { x, y } = getPoint(point.value, index);
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="4"
              fill={color}
            />
          );
        })}

        {/* Labels */}
        {data.map((point, index) => {
          const { x, y } = getPoint(110, index);
          return (
            <text
              key={index}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              className={styles.label}
            >
              {point.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
