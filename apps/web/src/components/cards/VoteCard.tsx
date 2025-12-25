import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import styles from './VoteCard.module.css';

export interface VoteOption {
  id: string;
  label: string;
  votes: number;
  weight: number;
  percentage: number;
}

export interface VoteCardProps {
  id: string;
  title: string;
  description: string;
  voteType: 'single' | 'multiple' | 'ranked';
  options: VoteOption[];
  status: 'active' | 'closed';
  endsAt: string;
  totalVotes: number;
  totalWeight: number;
  quorumPercentage: number;
  quorumMet: boolean;
  hasVoted?: boolean;
  userVote?: string[];
  onClick?: () => void;
  onVote?: () => void;
}

export const VoteCard: React.FC<VoteCardProps> = ({
  id,
  title,
  description,
  voteType,
  options,
  status,
  endsAt,
  totalVotes,
  totalWeight,
  quorumPercentage,
  quorumMet,
  hasVoted = false,
  userVote,
  onClick,
  onVote,
}) => {
  const getStatusBadge = () => {
    if (status === 'closed') {
      return <Badge variant="default" size="sm">Closed</Badge>;
    }
    return <Badge variant="success" size="sm">Active</Badge>;
  };

  const getWinningOption = () => {
    return options.reduce((max, option) => 
      option.weight > max.weight ? option : max
    , options[0]);
  };

  const winningOption = getWinningOption();

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.description}>{description}</p>
        </div>
        {getStatusBadge()}
      </div>

      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <span className={styles.metaIcon}>🗳️</span>
          {totalVotes.toLocaleString()} votes
        </span>
        <span className={styles.metaItem}>
          <span className={styles.metaIcon}>⚖️</span>
          {totalWeight.toLocaleString()} weight
        </span>
        <span className={styles.metaItem}>
          <span className={styles.metaIcon}>⏰</span>
          {status === 'active' ? `Ends ${endsAt}` : `Ended ${endsAt}`}
        </span>
      </div>

      <div className={styles.quorum}>
        <div className={styles.quorumHeader}>
          <span className={styles.quorumLabel}>Quorum</span>
          <span className={styles.quorumValue}>
            {quorumMet ? '✓ Met' : `${quorumPercentage}% required`}
          </span>
        </div>
        <Progress
          value={totalVotes}
          max={100}
          variant={quorumMet ? 'success' : 'default'}
          size="sm"
        />
      </div>

      <div className={styles.options}>
        {options.map((option) => {
          const isWinning = option.id === winningOption.id && status === 'closed';
          const isUserVote = userVote?.includes(option.id);

          return (
            <div
              key={option.id}
              className={`${styles.option} ${isWinning ? styles.winning : ''} ${isUserVote ? styles.userVote : ''}`}
            >
              <div className={styles.optionHeader}>
                <span className={styles.optionLabel}>
                  {isWinning && '🏆 '}
                  {option.label}
                  {isUserVote && ' (Your vote)'}
                </span>
                <span className={styles.optionPercentage}>{option.percentage}%</span>
              </div>
              <div className={styles.optionBar}>
                <div
                  className={styles.optionFill}
                  style={{ width: `${option.percentage}%` }}
                />
              </div>
              <div className={styles.optionStats}>
                <span>{option.votes} votes</span>
                <span>•</span>
                <span>{option.weight} weight</span>
              </div>
            </div>
          );
        })}
      </div>

      {status === 'active' && !hasVoted && (
        <div className={styles.actions}>
          <Button
            fullWidth
            onClick={(e) => {
              e.stopPropagation();
              onVote?.();
            }}
          >
            Cast Your Vote
          </Button>
        </div>
      )}

      {hasVoted && (
        <div className={styles.votedBanner}>
          <span className={styles.votedIcon}>✓</span>
          <span>You voted in this proposal</span>
        </div>
      )}
    </Card>
  );
};
