import React from 'react';
import { Card } from '@/components/ui';
import styles from './ActivityHeatmap.module.css';

interface ActivityHeatmapProps {
  data: number[][];
  days?: string[];
  hours?: string[];
}

export const ActivityHeatmap: React.FC<ActivityHeatmapProps> = ({
  data,
  days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  hours = ['0', '3', '6', '9', '12', '15', '18', '21'],
}) => {
  const maxValue = Math.max(...data.flat());

  const getColor = (value: number) => {
    const intensity = value / maxValue;
    if (intensity === 0) return '#f3f4f6';
    if (intensity < 0.25) return '#dbeafe';
    if (intensity < 0.5) return '#93c5fd';
    if (intensity < 0.75) return '#3b82f6';
    return '#1e40af';
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Activity Heatmap</h3>
      <p className={styles.subtitle}>Best times to post based on member activity</p>

      <div className={styles.heatmap}>
        <div className={styles.yAxis}>
          {days.map((day) => (
            <div key={day} className={styles.yLabel}>
              {day}
            </div>
          ))}
        </div>

        <div className={styles.grid}>
          <div className={styles.xAxis}>
            {hours.map((hour) => (
              <div key={hour} className={styles.xLabel}>
                {hour}
              </div>
            ))}
          </div>

          <div className={styles.cells}>
            {data.map((row, dayIndex) => (
              <div key={dayIndex} className={styles.row}>
                {row.map((value, hourIndex) => (
                  <div
                    key={hourIndex}
                    className={styles.cell}
                    style={{ backgroundColor: getColor(value) }}
                    title={`${days[dayIndex]} ${hours[hourIndex]}:00 - ${value} activities`}
                  >
                    {value > 0 && <span className={styles.cellValue}>{value}</span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.legend}>
        <span className={styles.legendLabel}>Less</span>
        <div className={styles.legendColors}>
          <div className={styles.legendColor} style={{ backgroundColor: '#f3f4f6' }} />
          <div className={styles.legendColor} style={{ backgroundColor: '#dbeafe' }} />
          <div className={styles.legendColor} style={{ backgroundColor: '#93c5fd' }} />
          <div className={styles.legendColor} style={{ backgroundColor: '#3b82f6' }} />
          <div className={styles.legendColor} style={{ backgroundColor: '#1e40af' }} />
        </div>
        <span className={styles.legendLabel}>More</span>
      </div>
    </Card>
  );
};
