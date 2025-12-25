import React from 'react';
import { Card, Progress } from '@/components/ui';
import styles from './UsageMeter.module.css';

interface UsageData {
  current: number;
  limit: number;
  unit: string;
}

interface UsageMeterProps {
  apiCalls: UsageData;
  storage: UsageData;
  members: UsageData;
}

export const UsageMeter: React.FC<UsageMeterProps> = ({
  apiCalls,
  storage,
  members,
}) => {
  const getPercentage = (current: number, limit: number) => {
    if (limit === -1) return 0; // unlimited
    return Math.min((current / limit) * 100, 100);
  };

  const getVariant = (percentage: number) => {
    if (percentage >= 90) return 'danger';
    if (percentage >= 75) return 'warning';
    return 'success';
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Usage This Period</h3>

      <div className={styles.usageItems}>
        {/* API Calls */}
        <div className={styles.usageItem}>
          <div className={styles.usageHeader}>
            <span className={styles.usageLabel}>API Calls</span>
            <span className={styles.usageValue}>
              {apiCalls.current.toLocaleString()} /{' '}
              {apiCalls.limit === -1
                ? 'Unlimited'
                : apiCalls.limit.toLocaleString()}
            </span>
          </div>
          {apiCalls.limit !== -1 && (
            <>
              <Progress
                value={getPercentage(apiCalls.current, apiCalls.limit)}
                variant={getVariant(getPercentage(apiCalls.current, apiCalls.limit))}
              />
              <div className={styles.usageFooter}>
                <span className={styles.percentage}>
                  {getPercentage(apiCalls.current, apiCalls.limit).toFixed(1)}% used
                </span>
                <span className={styles.remaining}>
                  {(apiCalls.limit - apiCalls.current).toLocaleString()} remaining
                </span>
              </div>
            </>
          )}
        </div>

        {/* Storage */}
        <div className={styles.usageItem}>
          <div className={styles.usageHeader}>
            <span className={styles.usageLabel}>Storage</span>
            <span className={styles.usageValue}>
              {storage.current.toFixed(2)} {storage.unit} /{' '}
              {storage.limit === -1
                ? 'Unlimited'
                : `${storage.limit} ${storage.unit}`}
            </span>
          </div>
          {storage.limit !== -1 && (
            <>
              <Progress
                value={getPercentage(storage.current, storage.limit)}
                variant={getVariant(getPercentage(storage.current, storage.limit))}
              />
              <div className={styles.usageFooter}>
                <span className={styles.percentage}>
                  {getPercentage(storage.current, storage.limit).toFixed(1)}% used
                </span>
                <span className={styles.remaining}>
                  {(storage.limit - storage.current).toFixed(2)} {storage.unit}{' '}
                  remaining
                </span>
              </div>
            </>
          )}
        </div>

        {/* Members */}
        <div className={styles.usageItem}>
          <div className={styles.usageHeader}>
            <span className={styles.usageLabel}>Members</span>
            <span className={styles.usageValue}>
              {members.current.toLocaleString()}
              {members.limit !== -1 && ` / ${members.limit.toLocaleString()}`}
            </span>
          </div>
          {members.limit !== -1 && (
            <>
              <Progress
                value={getPercentage(members.current, members.limit)}
                variant={getVariant(getPercentage(members.current, members.limit))}
              />
              <div className={styles.usageFooter}>
                <span className={styles.percentage}>
                  {getPercentage(members.current, members.limit).toFixed(1)}% used
                </span>
                <span className={styles.remaining}>
                  {(members.limit - members.current).toLocaleString()} remaining
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};
