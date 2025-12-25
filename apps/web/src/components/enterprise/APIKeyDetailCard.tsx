import React from 'react';
import { Card, Badge, Button } from '@/components/ui';
import { SparklineChart } from '@/components/charts';
import styles from './APIKeyDetailCard.module.css';

interface APIKeyDetailCardProps {
  apiKey: {
    id: string;
    name: string;
    key: string;
    scopes: string[];
    rateLimit: number;
    usage: number;
    createdAt: Date;
    lastUsed?: Date;
    expiresAt?: Date;
  };
  usageData: number[];
  onRevoke: () => void;
  onEdit: () => void;
}

export const APIKeyDetailCard: React.FC<APIKeyDetailCardProps> = ({
  apiKey,
  usageData,
  onRevoke,
  onEdit,
}) => {
  const usagePercentage = (apiKey.usage / apiKey.rateLimit) * 100;

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.name}>{apiKey.name}</h3>
          <code className={styles.key}>{apiKey.key}</code>
        </div>
        <div className={styles.actions}>
          <Button size="sm" variant="secondary" onClick={onEdit}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={onRevoke}>
            Revoke
          </Button>
        </div>
      </div>

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Usage</span>
          <span className={styles.statValue}>
            {apiKey.usage.toLocaleString()} / {apiKey.rateLimit.toLocaleString()}
          </span>
          <div className={styles.progress}>
            <div 
              className={styles.progressBar}
              style={{ width: `${Math.min(usagePercentage, 100)}%` }}
            />
          </div>
        </div>

        <div className={styles.stat}>
          <span className={styles.statLabel}>Last 7 Days</span>
          <SparklineChart data={usageData} width={120} height={40} />
        </div>
      </div>

      <div className={styles.scopes}>
        <span className={styles.scopesLabel}>Scopes:</span>
        <div className={styles.scopesList}>
          {apiKey.scopes.map((scope) => (
            <Badge key={scope} variant="info">{scope}</Badge>
          ))}
        </div>
      </div>

      <div className={styles.meta}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>Created:</span>
          <span>{new Date(apiKey.createdAt).toLocaleDateString()}</span>
        </div>
        {apiKey.lastUsed && (
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Last Used:</span>
            <span>{new Date(apiKey.lastUsed).toLocaleDateString()}</span>
          </div>
        )}
        {apiKey.expiresAt && (
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Expires:</span>
            <span>{new Date(apiKey.expiresAt).toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </Card>
  );
};
