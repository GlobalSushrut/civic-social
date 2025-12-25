'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, Badge, Timeline, StatCard } from '@/components/ui';
import styles from './track.module.css';

interface DeliveryTracking {
  route: {
    id: string;
    status: string;
    totalDistance: number;
    estimatedDuration: number;
  };
  courierLocation: {
    latitude: number;
    longitude: number;
    speed: number;
    timestamp: Date;
  } | null;
  nextStop: {
    id: string;
    orderId: string;
    address: string;
    status: string;
  } | null;
  eta: {
    estimatedArrival: Date;
    distance: number;
    duration: number;
    confidence: number;
  } | null;
}

export default function TrackDeliveryPage() {
  const params = useParams();
  const routeId = params.routeId as string;
  const [tracking, setTracking] = useState<DeliveryTracking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTracking();
    const interval = setInterval(fetchTracking, 10000); // Update every 10s
    return () => clearInterval(interval);
  }, [routeId]);

  const fetchTracking = async () => {
    try {
      const response = await fetch(`/api/delivery/routes/${routeId}/track`);
      const data = await response.json();
      if (data.success) {
        setTracking(data.tracking);
      }
    } catch (error) {
      console.error('Failed to fetch tracking:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading tracking info...</div>;
  }

  if (!tracking) {
    return <div className={styles.error}>Tracking not found</div>;
  }

  const timelineItems = [
    {
      id: '1',
      title: 'Order Confirmed',
      description: 'Your order has been confirmed',
      timestamp: '10:00 AM',
      status: 'completed' as const,
    },
    {
      id: '2',
      title: 'Out for Delivery',
      description: 'Courier is on the way',
      timestamp: '11:30 AM',
      status: 'current' as const,
    },
    {
      id: '3',
      title: 'Delivered',
      description: 'Package delivered',
      timestamp: 'Estimated 2:30 PM',
      status: 'pending' as const,
    },
  ];

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Track Delivery</h1>
        <Badge variant={tracking.route.status === 'in_progress' ? 'success' : 'default'}>
          {tracking.route.status}
        </Badge>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainContent}>
          <Card className={styles.mapCard}>
            <div className={styles.map}>
              {/* Map integration would go here */}
              <div className={styles.mapPlaceholder}>
                <p>🗺️ Live Map</p>
                {tracking.courierLocation && (
                  <p className={styles.location}>
                    Courier at: {tracking.courierLocation.latitude.toFixed(4)}, {tracking.courierLocation.longitude.toFixed(4)}
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card className={styles.timelineCard}>
            <h3 className={styles.cardTitle}>Delivery Progress</h3>
            <Timeline items={timelineItems} />
          </Card>
        </div>

        <div className={styles.sidebar}>
          {tracking.eta && (
            <StatCard
              title="Estimated Arrival"
              value={new Date(tracking.eta.estimatedArrival).toLocaleTimeString()}
              description={`${tracking.eta.duration.toFixed(0)} minutes away`}
              icon="🚚"
              color="blue"
            />
          )}

          {tracking.nextStop && (
            <Card className={styles.stopCard}>
              <h3 className={styles.cardTitle}>Next Stop</h3>
              <div className={styles.stopInfo}>
                <p className={styles.address}>{tracking.nextStop.address}</p>
                <Badge>{tracking.nextStop.status}</Badge>
              </div>
            </Card>
          )}

          {tracking.courierLocation && (
            <Card className={styles.courierCard}>
              <h3 className={styles.cardTitle}>Courier Info</h3>
              <div className={styles.courierInfo}>
                <p>Speed: {tracking.courierLocation.speed.toFixed(1)} km/h</p>
                <p className={styles.timestamp}>
                  Last updated: {new Date(tracking.courierLocation.timestamp).toLocaleTimeString()}
                </p>
              </div>
            </Card>
          )}

          <Card className={styles.statsCard}>
            <h3 className={styles.cardTitle}>Route Stats</h3>
            <div className={styles.stats}>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Distance</span>
                <span className={styles.statValue}>{tracking.route.totalDistance.toFixed(1)} km</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statLabel}>Duration</span>
                <span className={styles.statValue}>{tracking.route.estimatedDuration.toFixed(0)} min</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  );
}
