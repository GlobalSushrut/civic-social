import React from 'react';
import styles from './HeatmapChart.module.css';

interface HeatmapChartProps {
  data: number[][];
  xLabels: string[];
  yLabels: string[];
  colorScheme?: 'blue' | 'green' | 'red';
}

export const HeatmapChart: React.FC<HeatmapChartProps> = ({
  data,
  xLabels,
  yLabels,
  colorScheme = 'blue',
}) => {
  const maxValue = Math.max(...data.flat());
  
  const getColor = (value: number) => {
    const intensity = value / maxValue;
    const colors = {
      blue: ['#eff6ff', '#dbeafe', '#93c5fd', '#3b82f6', '#1e40af'],
      green: ['#f0fdf4', '#dcfce7', '#86efac', '#10b981', '#166534'],
      red: ['#fef2f2', '#fee2e2', '#fca5a5', '#ef4444', '#991b1b'],
    };
    
    const scheme = colors[colorScheme];
    if (intensity === 0) return scheme[0];
    if (intensity < 0.25) return scheme[1];
    if (intensity < 0.5) return scheme[2];
    if (intensity < 0.75) return scheme[3];
    return scheme[4];
  };

  return (
    <div className={styles.container}>
      <div className={styles.heatmap}>
        <div className={styles.yLabels}>
          {yLabels.map((label, i) => (
            <div key={i} className={styles.yLabel}>{label}</div>
          ))}
        </div>
        
        <div className={styles.grid}>
          <div className={styles.xLabels}>
            {xLabels.map((label, i) => (
              <div key={i} className={styles.xLabel}>{label}</div>
            ))}
          </div>
          
          <div className={styles.cells}>
            {data.map((row, y) => (
              <div key={y} className={styles.row}>
                {row.map((value, x) => (
                  <div
                    key={x}
                    className={styles.cell}
                    style={{ backgroundColor: getColor(value) }}
                    title={`${yLabels[y]} - ${xLabels[x]}: ${value}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
