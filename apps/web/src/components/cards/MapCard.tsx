import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import styles from './MapCard.module.css';

export interface MapLocation {
  lat: number;
  lon: number;
  address: string;
}

export interface MapCardProps {
  location: MapLocation;
  title?: string;
  issueCount?: number;
  radius?: number;
  showDirections?: boolean;
  variant?: 'default' | 'compact' | 'interactive';
  onClick?: () => void;
  onGetDirections?: () => void;
}

export const MapCard: React.FC<MapCardProps> = ({
  location,
  title,
  issueCount,
  radius,
  showDirections = true,
  variant = 'default',
  onClick,
  onGetDirections,
}) => {
  // Static map URL (using OpenStreetMap tiles)
  const getMapUrl = () => {
    const zoom = 15;
    const width = 600;
    const height = variant === 'compact' ? 200 : 400;
    
    // This would be replaced with actual map tile service
    return `https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s+2563eb(${location.lon},${location.lat})/${location.lon},${location.lat},${zoom}/${width}x${height}@2x?access_token=YOUR_TOKEN`;
  };

  if (variant === 'compact') {
    return (
      <Card hoverable clickable onClick={onClick} className={styles.compactCard}>
        <div className={styles.compactMap}>
          <div className={styles.mapPlaceholder}>
            <span className={styles.mapIcon}>🗺️</span>
          </div>
        </div>
        <div className={styles.compactInfo}>
          <p className={styles.compactAddress}>{location.address}</p>
          {issueCount !== undefined && (
            <Badge variant="default" size="sm">
              {issueCount} issues
            </Badge>
          )}
        </div>
      </Card>
    );
  }

  if (variant === 'interactive') {
    return (
      <Card className={styles.interactiveCard}>
        <div className={styles.mapContainer}>
          <div className={styles.mapPlaceholder}>
            <span className={styles.mapIcon}>🗺️</span>
            <p className={styles.mapLabel}>Interactive Map</p>
          </div>
          <div className={styles.mapOverlay}>
            <Badge variant="info" size="sm">
              📍 {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
            </Badge>
          </div>
        </div>
        
        <div className={styles.mapInfo}>
          <div className={styles.locationDetails}>
            <h4 className={styles.locationTitle}>{title || 'Location'}</h4>
            <p className={styles.locationAddress}>{location.address}</p>
            
            {radius && (
              <div className={styles.radiusInfo}>
                <span className={styles.radiusIcon}>⭕</span>
                <span className={styles.radiusText}>
                  Showing issues within {radius}km
                </span>
              </div>
            )}
            
            {issueCount !== undefined && (
              <div className={styles.issueCount}>
                <span className={styles.issueIcon}>📍</span>
                <span className={styles.issueText}>
                  {issueCount} issues in this area
                </span>
              </div>
            )}
          </div>
          
          {showDirections && (
            <div className={styles.actions}>
              <Button
                variant="secondary"
                fullWidth
                onClick={onGetDirections}
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                }
              >
                Get Directions
              </Button>
            </div>
          )}
        </div>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className={styles.card}>
      <div className={styles.mapContainer}>
        <div className={styles.mapPlaceholder}>
          <span className={styles.mapIcon}>🗺️</span>
        </div>
      </div>
      
      <div className={styles.info}>
        <p className={styles.address}>{location.address}</p>
        <p className={styles.coordinates}>
          {location.lat.toFixed(6)}, {location.lon.toFixed(6)}
        </p>
      </div>
    </Card>
  );
};
