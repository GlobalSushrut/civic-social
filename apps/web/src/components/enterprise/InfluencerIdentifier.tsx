import React from 'react';
import { Card, Avatar, Badge } from '@/components/ui';
import styles from './InfluencerIdentifier.module.css';

interface Influencer {
  id: string;
  name: string;
  avatar?: string;
  followers: number;
  engagement: number;
  reach: number;
}

interface InfluencerIdentifierProps {
  influencers: Influencer[];
}

export const InfluencerIdentifier: React.FC<InfluencerIdentifierProps> = ({ influencers }) => {
  return (
    <Card className={styles.container}>
      <h3>Top Influencers</h3>
      <div className={styles.list}>
        {influencers.map((influencer, index) => (
          <div key={influencer.id} className={styles.item}>
            <span className={styles.rank}>#{index + 1}</span>
            <Avatar name={influencer.name} src={influencer.avatar} size="md" />
            <div className={styles.info}>
              <span className={styles.name}>{influencer.name}</span>
              <div className={styles.stats}>
                <span>{influencer.followers} followers</span>
                <span>•</span>
                <span>{influencer.engagement}% engagement</span>
              </div>
            </div>
            <Badge variant="info">{influencer.reach} reach</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
};
