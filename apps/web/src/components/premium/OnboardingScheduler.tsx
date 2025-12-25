import React, { useState } from 'react';
import { Card, Input, Button } from '@/components/ui';
import styles from './OnboardingScheduler.module.css';

export const OnboardingScheduler: React.FC = () => {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  return (
    <Card className={styles.container}>
      <h2>Schedule Onboarding Call</h2>
      <p>Book a 1-on-1 session with our team</p>
      <div className={styles.form}>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <Button>Schedule Call</Button>
      </div>
    </Card>
  );
};
