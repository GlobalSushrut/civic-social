import React, { forwardRef } from 'react';
import styles from './Toggle.module.css';

export interface ToggleProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Toggle = forwardRef<HTMLInputElement, ToggleProps>(
  ({ label, helperText, size = 'md', className = '', disabled, ...props }, ref) => {
    const wrapperClasses = [styles.wrapper, disabled && styles.disabled, className]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={wrapperClasses}>
        <label className={styles.label}>
          <input ref={ref} type="checkbox" className={styles.input} disabled={disabled} {...props} />
          <span className={`${styles.toggle} ${styles[size]}`}>
            <span className={styles.slider} />
          </span>
          {label && (
            <span className={styles.labelContent}>
              <span className={styles.labelText}>{label}</span>
              {helperText && <span className={styles.helperText}>{helperText}</span>}
            </span>
          )}
        </label>
      </div>
    );
  },
);

Toggle.displayName = 'Toggle';
