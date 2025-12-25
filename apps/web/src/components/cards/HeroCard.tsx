import React from 'react';
import { Button } from '@/components/ui/Button';
import styles from './HeroCard.module.css';

export interface HeroCardProps {
  variant?: 'welcome' | 'feature' | 'stats' | 'cta';
  title: string;
  subtitle?: string;
  description?: string;
  backgroundImage?: string;
  icon?: string;
  stats?: {
    label: string;
    value: string | number;
  }[];
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export const HeroCard: React.FC<HeroCardProps> = ({
  variant = 'welcome',
  title,
  subtitle,
  description,
  backgroundImage,
  icon,
  stats,
  primaryAction,
  secondaryAction,
}) => {
  if (variant === 'welcome') {
    return (
      <div className={`${styles.hero} ${styles.welcome}`}>
        {backgroundImage && (
          <div className={styles.background}>
            <img src={backgroundImage} alt="" />
            <div className={styles.overlay} />
          </div>
        )}
        <div className={styles.content}>
          {icon && <div className={styles.icon}>{icon}</div>}
          <h1 className={styles.title}>{title}</h1>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          {description && <p className={styles.description}>{description}</p>}
          {(primaryAction || secondaryAction) && (
            <div className={styles.actions}>
              {primaryAction && (
                <Button size="lg" onClick={primaryAction.onClick}>
                  {primaryAction.label}
                </Button>
              )}
              {secondaryAction && (
                <Button size="lg" variant="secondary" onClick={secondaryAction.onClick}>
                  {secondaryAction.label}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'feature') {
    return (
      <div className={`${styles.hero} ${styles.feature}`}>
        <div className={styles.featureContent}>
          <div className={styles.featureText}>
            {icon && <div className={styles.featureIcon}>{icon}</div>}
            <h2 className={styles.featureTitle}>{title}</h2>
            {description && <p className={styles.featureDescription}>{description}</p>}
            {primaryAction && (
              <Button onClick={primaryAction.onClick}>
                {primaryAction.label}
              </Button>
            )}
          </div>
          {backgroundImage && (
            <div className={styles.featureImage}>
              <img src={backgroundImage} alt={title} />
            </div>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'stats') {
    return (
      <div className={`${styles.hero} ${styles.stats}`}>
        <div className={styles.statsHeader}>
          <h2 className={styles.statsTitle}>{title}</h2>
          {description && <p className={styles.statsDescription}>{description}</p>}
        </div>
        {stats && (
          <div className={styles.statsGrid}>
            {stats.map((stat, index) => (
              <div key={index} className={styles.statItem}>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'cta') {
    return (
      <div className={`${styles.hero} ${styles.cta}`}>
        <div className={styles.ctaContent}>
          {icon && <div className={styles.ctaIcon}>{icon}</div>}
          <h2 className={styles.ctaTitle}>{title}</h2>
          {description && <p className={styles.ctaDescription}>{description}</p>}
          <div className={styles.ctaActions}>
            {primaryAction && (
              <Button size="lg" onClick={primaryAction.onClick}>
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button size="lg" variant="ghost" onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
