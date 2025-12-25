import React from 'react';
import { Card } from '@/components/ui';
import { DonutChart } from '@/components/charts';
import styles from './SentimentAnalysis.module.css';

interface SentimentAnalysisProps {
  positive: number;
  neutral: number;
  negative: number;
}

export const SentimentAnalysis: React.FC<SentimentAnalysisProps> = ({ positive, neutral, negative }) => {
  const data = [
    { label: 'Positive', value: positive },
    { label: 'Neutral', value: neutral },
    { label: 'Negative', value: negative },
  ];

  return (
    <Card className={styles.container}>
      <h3>Sentiment Analysis</h3>
      <p className={styles.subtitle}>Overall community mood</p>
      <DonutChart data={data} size={300} />
    </Card>
  );
};
