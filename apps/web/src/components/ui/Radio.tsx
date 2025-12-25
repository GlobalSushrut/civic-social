import React, { forwardRef } from 'react';
import styles from './Radio.module.css';

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
  error?: string;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, error, className = '', disabled, ...props }, ref) => {
    const wrapperClasses = [styles.wrapper, disabled && styles.disabled, className]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={wrapperClasses}>
        <label className={styles.label}>
          <input ref={ref} type="radio" className={styles.input} disabled={disabled} {...props} />
          <span className={styles.radio}>
            <span className={styles.dot} />
          </span>
          {label && <span className={styles.labelText}>{label}</span>}
        </label>
        {error && <p className={styles.errorText}>{error}</p>}
      </div>
    );
  },
);

Radio.displayName = 'Radio';

// Radio Group Component
export interface RadioGroupProps {
  children: React.ReactNode;
  label?: string;
  error?: string;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  children,
  label,
  error,
  className = '',
}) => {
  return (
    <div className={`${styles.group} ${className}`}>
      {label && <p className={styles.groupLabel}>{label}</p>}
      <div className={styles.groupItems}>{children}</div>
      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
};
