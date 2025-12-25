import React, { useState } from 'react';
import styles from './Rating.module.css';

interface RatingProps {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  allowHalf?: boolean;
}

export const Rating: React.FC<RatingProps> = ({
  value,
  onChange,
  max = 5,
  readonly = false,
  size = 'md',
  showValue = false,
  allowHalf = false,
}) => {
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const handleClick = (index: number, isHalf: boolean) => {
    if (readonly || !onChange) return;
    const newValue = isHalf ? index + 0.5 : index + 1;
    onChange(newValue);
  };

  const handleMouseMove = (index: number, e: React.MouseEvent<HTMLDivElement>) => {
    if (readonly || !onChange) return;
    if (allowHalf) {
      const rect = e.currentTarget.getBoundingClientRect();
      const isHalf = e.clientX - rect.left < rect.width / 2;
      setHoverValue(isHalf ? index + 0.5 : index + 1);
    } else {
      setHoverValue(index + 1);
    }
  };

  const handleMouseLeave = () => {
    setHoverValue(null);
  };

  const displayValue = hoverValue !== null ? hoverValue : value;

  return (
    <div className={`${styles.rating} ${styles[size]}`}>
      <div className={styles.stars} onMouseLeave={handleMouseLeave}>
        {Array.from({ length: max }).map((_, index) => {
          const filled = displayValue >= index + 1;
          const halfFilled = displayValue > index && displayValue < index + 1;

          return (
            <div
              key={index}
              className={`${styles.star} ${readonly ? '' : styles.interactive}`}
              onMouseMove={(e) => handleMouseMove(index, e)}
              onClick={(e) => {
                if (allowHalf) {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const isHalf = e.clientX - rect.left < rect.width / 2;
                  handleClick(index, isHalf);
                } else {
                  handleClick(index, false);
                }
              }}
            >
              <svg viewBox="0 0 24 24" className={styles.starBg}>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                className={styles.starFill}
                style={{
                  clipPath: halfFilled
                    ? 'inset(0 50% 0 0)'
                    : filled
                    ? 'none'
                    : 'inset(0 100% 0 0)',
                }}
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
          );
        })}
      </div>
      {showValue && (
        <span className={styles.value}>
          {displayValue.toFixed(allowHalf ? 1 : 0)} / {max}
        </span>
      )}
    </div>
  );
};
