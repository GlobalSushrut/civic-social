import React from 'react';
import { Card } from '@/components/ui';
import styles from './CohortAnalysisTable.module.css';

interface CohortAnalysisTableProps {
  groupId: string;
}

export const CohortAnalysisTable: React.FC<CohortAnalysisTableProps> = ({ groupId }) => {
  const [cohorts] = React.useState([
    { cohort: '2024-01', retention: [100, 85, 72, 65, 60, 58] },
    { cohort: '2024-02', retention: [100, 88, 75, 68, 62] },
    { cohort: '2024-03', retention: [100, 90, 78, 70] },
    { cohort: '2024-04', retention: [100, 92, 80] },
    { cohort: '2024-05', retention: [100, 94] },
    { cohort: '2024-06', retention: [100] },
  ]);

  const getColor = (value: number) => {
    if (value >= 80) return '#10b981';
    if (value >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getOpacity = (value: number) => {
    return 0.2 + (value / 100) * 0.8;
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Cohort Retention Analysis</h3>
      
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.headerCell}>Cohort</th>
              <th className={styles.headerCell}>Month 0</th>
              <th className={styles.headerCell}>Month 1</th>
              <th className={styles.headerCell}>Month 2</th>
              <th className={styles.headerCell}>Month 3</th>
              <th className={styles.headerCell}>Month 4</th>
              <th className={styles.headerCell}>Month 5</th>
            </tr>
          </thead>
          <tbody>
            {cohorts.map((cohort) => (
              <tr key={cohort.cohort}>
                <td className={styles.cohortCell}>{cohort.cohort}</td>
                {[0, 1, 2, 3, 4, 5].map((index) => {
                  const value = cohort.retention[index];
                  return (
                    <td
                      key={index}
                      className={styles.valueCell}
                      style={{
                        backgroundColor: value
                          ? getColor(value)
                          : 'transparent',
                        opacity: value ? getOpacity(value) : 1,
                      }}
                    >
                      {value ? `${value}%` : '-'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ backgroundColor: '#10b981' }} />
          <span>80%+ retention</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ backgroundColor: '#f59e0b' }} />
          <span>60-80% retention</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.legendColor} style={{ backgroundColor: '#ef4444' }} />
          <span>&lt;60% retention</span>
        </div>
      </div>
    </Card>
  );
};
