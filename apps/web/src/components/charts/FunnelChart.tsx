import React from 'react';
import styles from './FunnelChart.module.css';

interface FunnelStage {
  label: string;
  value: number;
  color?: string;
}

interface FunnelChartProps {
  data: FunnelStage[];
  height?: number;
}

export const FunnelChart: React.FC<FunnelChartProps> = ({
  data,
  height = 400,
}) => {
  if (data.length === 0) {
    return <div className={styles.empty}>No data available</div>;
  }

  const maxValue = data[0].value;
  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className={styles.container} style={{ height }}>
      {data.map((stage, index) => {
        const percentage = (stage.value / maxValue) * 100;
        const dropoff = index > 0 
          ? ((data[index - 1].value - stage.value) / data[index - 1].value) * 100 
          : 0;
        const color = stage.color || colors[index % colors.length];

        return (
          <div key={index} className={styles.stage}>
            <div
              className={styles.bar}
              style={{
                width: `${percentage}%`,
                backgroundColor: color,
              }}
            >
              <div className={styles.barContent}>
                <span className={styles.stageLabel}>{stage.label}</span>
                <span className={styles.stageValue}>
                  {stage.value.toLocaleString()} ({percentage.toFixed(1)}%)
                </span>
              </div>
            </div>
            {index > 0 && dropoff > 0 && (
              <div className={styles.dropoff}>
                ↓ {dropoff.toFixed(1)}% drop-off
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
