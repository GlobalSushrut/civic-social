import React from 'react';
import { Card, Button } from '@/components/ui';
import styles from './ThemePreview.module.css';

interface ThemePreviewProps {
  primaryColor: string;
  secondaryColor: string;
  logo?: string;
}

export const ThemePreview: React.FC<ThemePreviewProps> = ({
  primaryColor,
  secondaryColor,
  logo,
}) => {
  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Theme Preview</h3>
      
      <div className={styles.preview}>
        <div className={styles.mockNav} style={{ backgroundColor: primaryColor }}>
          {logo ? (
            <img src={logo} alt="Logo" className={styles.logo} />
          ) : (
            <div className={styles.logoPlaceholder}>Logo</div>
          )}
          <div className={styles.navItems}>
            <div className={styles.navItem}>Home</div>
            <div className={styles.navItem}>Groups</div>
            <div className={styles.navItem}>Messages</div>
          </div>
        </div>

        <div className={styles.mockContent}>
          <div className={styles.mockCard}>
            <h4>Sample Post</h4>
            <p>This is how your content will look with the selected theme.</p>
            <div className={styles.mockButtons}>
              <button
                className={styles.mockButton}
                style={{ backgroundColor: primaryColor }}
              >
                Primary Action
              </button>
              <button
                className={styles.mockButton}
                style={{ backgroundColor: secondaryColor }}
              >
                Secondary Action
              </button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
