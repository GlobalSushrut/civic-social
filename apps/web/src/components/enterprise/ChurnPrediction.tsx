import React from 'react';
import { Card, Badge, Avatar } from '@/components/ui';
import styles from './ChurnPrediction.module.css';

interface AtRiskMember {
  id: string;
  name: string;
  avatar?: string;
  riskScore: number;
  lastActive: Date;
}

interface ChurnPredictionProps {
  members: AtRiskMember[];
}

export const ChurnPrediction: React.FC<ChurnPredictionProps> = ({ members }) => {
  return (
    <Card className={styles.container}>
      <h3>At-Risk Members</h3>
      <p className={styles.subtitle}>Members likely to churn</p>
      <div className={styles.list}>
        {members.map((member) => (
          <div key={member.id} className={styles.item}>
            <Avatar name={member.name} src={member.avatar} size="sm" />
            <div className={styles.info}>
              <span className={styles.name}>{member.name}</span>
              <span className={styles.lastActive}>
                Last active: {new Date(member.lastActive).toLocaleDateString()}
              </span>
            </div>
            <Badge variant="danger">{member.riskScore}% risk</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
};
