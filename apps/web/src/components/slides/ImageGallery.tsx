import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import styles from './ImageGallery.module.css';

export interface ImageGalleryProps {
  images: string[];
  columns?: 2 | 3 | 4;
  aspectRatio?: 'square' | 'video' | 'auto';
  showCount?: boolean;
  maxDisplay?: number;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  columns = 3,
  aspectRatio = 'square',
  showCount = true,
  maxDisplay = 4,
}) => {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const displayImages = images.slice(0, maxDisplay);
  const remainingCount = images.length - maxDisplay;

  const openLightbox = (index: number) => {
    setCurrentIndex(index);
    setSelectedImage(index);
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      <div className={`${styles.gallery} ${styles[`columns-${columns}`]}`}>
        {displayImages.map((image, index) => (
          <div
            key={index}
            className={`${styles.imageWrapper} ${styles[aspectRatio]}`}
            onClick={() => openLightbox(index)}
          >
            <img src={image} alt={`Gallery image ${index + 1}`} className={styles.image} />
            {index === maxDisplay - 1 && remainingCount > 0 && showCount && (
              <div className={styles.overlay}>
                <span className={styles.overlayText}>+{remainingCount}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedImage !== null && (
        <Modal isOpen={true} onClose={closeLightbox} size="full" showCloseButton={false}>
          <div className={styles.lightbox}>
            <button className={styles.lightboxClose} onClick={closeLightbox} aria-label="Close">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 24L24 8M8 8l16 16" />
              </svg>
            </button>

            <button className={styles.lightboxArrowLeft} onClick={goToPrevious} aria-label="Previous">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 26L10 16l10-10" />
              </svg>
            </button>

            <div className={styles.lightboxContent}>
              <img src={images[currentIndex]} alt={`Image ${currentIndex + 1}`} className={styles.lightboxImage} />
              <div className={styles.lightboxCounter}>
                {currentIndex + 1} / {images.length}
              </div>
            </div>

            <button className={styles.lightboxArrowRight} onClick={goToNext} aria-label="Next">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6l10 10-10 10" />
              </svg>
            </button>
          </div>
        </Modal>
      )}
    </>
  );
};
