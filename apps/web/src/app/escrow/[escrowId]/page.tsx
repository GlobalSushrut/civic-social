'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, Button, Alert, Badge, Timeline, Drawer } from '@/components/ui';
import styles from './escrow.module.css';

interface EscrowData {
  id: string;
  transactionId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  status: string;
  conditions: Array<{
    type: string;
    value: any;
    met: boolean;
    metAt?: Date;
  }>;
  releaseAt?: Date;
  createdAt: Date;
}

export default function EscrowPage() {
  const params = useParams();
  const router = useRouter();
  const escrowId = params.escrowId as string;
  
  const [escrow, setEscrow] = useState<EscrowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDispute, setShowDispute] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

  useEffect(() => {
    fetchEscrow();
  }, [escrowId]);

  const fetchEscrow = async () => {
    try {
      const response = await fetch(`/api/escrow/${escrowId}`);
      const data = await response.json();
      if (data.success) {
        setEscrow(data.escrow);
      }
    } catch (error) {
      console.error('Failed to fetch escrow:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelivery = async () => {
    try {
      const response = await fetch(`/api/escrow/${escrowId}/confirm`, {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        fetchEscrow();
      }
    } catch (error) {
      console.error('Failed to confirm delivery:', error);
    }
  };

  const handleOpenDispute = async () => {
    try {
      const response = await fetch(`/api/escrow/${escrowId}/dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: disputeReason }),
      });
      const data = await response.json();
      if (data.success) {
        setShowDispute(false);
        fetchEscrow();
      }
    } catch (error) {
      console.error('Failed to open dispute:', error);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading escrow...</div>;
  }

  if (!escrow) {
    return <div className={styles.error}>Escrow not found</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'funded': return 'info';
      case 'released': return 'success';
      case 'disputed': return 'warning';
      case 'refunded': return 'danger';
      default: return 'default';
    }
  };

  const timelineItems = escrow.conditions.map((condition, index) => ({
    id: index.toString(),
    title: condition.type.replace('_', ' ').toUpperCase(),
    description: condition.met ? 'Completed' : 'Pending',
    timestamp: condition.metAt ? new Date(condition.metAt).toLocaleString() : 'Waiting',
    status: condition.met ? ('completed' as const) : ('pending' as const),
  }));

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Escrow Details</h1>
          <p className={styles.subtitle}>Transaction ID: {escrow.transactionId}</p>
        </div>
        <Badge variant={getStatusColor(escrow.status)}>
          {escrow.status.toUpperCase()}
        </Badge>
      </div>

      <div className={styles.grid}>
        <div className={styles.mainContent}>
          <Card className={styles.infoCard}>
            <h3 className={styles.cardTitle}>Transaction Information</h3>
            
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.label}>Amount</span>
                <span className={styles.value}>
                  {escrow.currency} {escrow.amount.toLocaleString()}
                </span>
              </div>
              
              <div className={styles.infoItem}>
                <span className={styles.label}>Status</span>
                <span className={styles.value}>{escrow.status}</span>
              </div>
              
              <div className={styles.infoItem}>
                <span className={styles.label}>Created</span>
                <span className={styles.value}>
                  {new Date(escrow.createdAt).toLocaleDateString()}
                </span>
              </div>
              
              {escrow.releaseAt && (
                <div className={styles.infoItem}>
                  <span className={styles.label}>Auto-release</span>
                  <span className={styles.value}>
                    {new Date(escrow.releaseAt).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card className={styles.conditionsCard}>
            <h3 className={styles.cardTitle}>Release Conditions</h3>
            <Timeline items={timelineItems} />
          </Card>

          {escrow.status === 'funded' && (
            <Alert variant="info">
              <strong>Escrow Active:</strong> Funds are held securely until all conditions are met or a dispute is resolved.
            </Alert>
          )}

          {escrow.status === 'disputed' && (
            <Alert variant="warning">
              <strong>Dispute Open:</strong> This transaction is under review. Both parties can submit evidence.
            </Alert>
          )}
        </div>

        <div className={styles.sidebar}>
          <Card className={styles.actionsCard}>
            <h3 className={styles.cardTitle}>Actions</h3>
            
            {escrow.status === 'funded' && (
              <>
                <Button
                  onClick={handleConfirmDelivery}
                  fullWidth
                  className={styles.actionBtn}
                >
                  Confirm Delivery
                </Button>
                
                <Button
                  variant="danger"
                  onClick={() => setShowDispute(true)}
                  fullWidth
                  className={styles.actionBtn}
                >
                  Open Dispute
                </Button>
              </>
            )}

            {escrow.status === 'released' && (
              <Alert variant="success">
                Funds have been released to the seller
              </Alert>
            )}

            {escrow.status === 'refunded' && (
              <Alert variant="info">
                Funds have been refunded to the buyer
              </Alert>
            )}
          </Card>

          <Card className={styles.helpCard}>
            <h3 className={styles.cardTitle}>Need Help?</h3>
            <p className={styles.helpText}>
              If you have issues with this transaction, you can open a dispute within 72 hours of delivery.
            </p>
            <Button variant="secondary" fullWidth>
              Contact Support
            </Button>
          </Card>
        </div>
      </div>

      <Drawer
        isOpen={showDispute}
        onClose={() => setShowDispute(false)}
        title="Open Dispute"
        position="right"
      >
        <div className={styles.disputeForm}>
          <p>Please describe the issue with this transaction:</p>
          
          <textarea
            className={styles.textarea}
            rows={6}
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Describe the problem..."
          />
          
          <div className={styles.disputeActions}>
            <Button variant="secondary" onClick={() => setShowDispute(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleOpenDispute}
              disabled={!disputeReason.trim()}
            >
              Submit Dispute
            </Button>
          </div>
        </div>
      </Drawer>
    </main>
  );
}
