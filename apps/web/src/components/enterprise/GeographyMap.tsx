import React from 'react';
import { Card } from '@/components/ui';
import styles from './GeographyMap.module.css';

interface GeographyData {
  country: string;
  count: number;
  percentage: number;
}

interface GeographyMapProps {
  data: GeographyData[];
}

export const GeographyMap: React.FC<GeographyMapProps> = ({ data }) => {
  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Members by Geography</h3>

      <div className={styles.list}>
        {data.map((item, index) => (
          <div key={index} className={styles.item}>
            <div className={styles.itemHeader}>
              <span className={styles.country}>{item.country}</span>
              <span className={styles.count}>{item.count.toLocaleString()}</span>
            </div>
            <div className={styles.barContainer}>
              <div
                className={styles.bar}
                style={{ width: `${(item.count / maxCount) * 100}%` }}
              />
            </div>
            <div className={styles.percentage}>{item.percentage.toFixed(1)}%</div>
          </div>
        ))}
      </div>
    </Card>
  );
};
