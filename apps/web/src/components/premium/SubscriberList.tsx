import React from 'react';
import { Card, Badge, Button } from '@/components/ui';
import styles from './SubscriberList.module.css';

interface Subscriber {
  id: string;
  email: string;
  status: 'subscribed' | 'unsubscribed';
  subscribedAt: Date;
}

interface SubscriberListProps {
  subscribers: Subscriber[];
}

export const SubscriberList: React.FC<SubscriberListProps> = ({ subscribers }) => {
  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Email Subscribers</h3>
      <div className={styles.list}>
        {subscribers.map((sub) => (
          <div key={sub.id} className={styles.item}>
            <span>{sub.email}</span>
            <Badge variant={sub.status === 'subscribed' ? 'success' : 'default'}>
              {sub.status}
            </Badge>
          </div>
        ))}
      </div>
    </Card>
  );
};
