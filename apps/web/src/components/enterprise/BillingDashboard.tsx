import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, StatCard } from '@/components/ui';
import styles from './BillingDashboard.module.css';

interface BillingDashboardProps {
  groupId: string;
}

export const BillingDashboard: React.FC<BillingDashboardProps> = ({ groupId }) => {
  const [subscription, setSubscription] = useState<any>(null);
  const [usage, setUsage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBillingData();
  }, [groupId]);

  const fetchBillingData = async () => {
    setLoading(true);
    try {
      // Fetch subscription
      const subResponse = await fetch(`/api/subscription/${groupId}`);
      const subData = await subResponse.json();

      // Fetch usage
      const usageResponse = await fetch(`/api/subscription/${groupId}/usage`);
      const usageData = await usageResponse.json();

      if (subData.success) setSubscription(subData.subscription);
      if (usageData.success) setUsage(usageData);
    } catch (error) {
      console.error('Failed to fetch billing data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading billing information...</div>;
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Active</Badge>;
      case 'trial':
        return <Badge variant="info">Trial</Badge>;
      case 'past_due':
        return <Badge variant="warning">Past Due</Badge>;
      case 'canceled':
        return <Badge variant="danger">Canceled</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className={styles.container}>
      {/* Subscription Overview */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Subscription</h2>
        <Card className={styles.subscriptionCard}>
          <div className={styles.subscriptionHeader}>
            <div>
              <h3 className={styles.planName}>
                {subscription?.planId === 'star_business' ? 'Star Business' : 'Community'}
              </h3>
              <p className={styles.planDescription}>
                {subscription?.billingCycle === 'monthly' ? 'Monthly' : 'Annual'} billing
              </p>
            </div>
            {getStatusBadge(subscription?.status || 'active')}
          </div>

          <div className={styles.subscriptionDetails}>
            <div className={styles.detail}>
              <span className={styles.detailLabel}>Current Period</span>
              <span className={styles.detailValue}>
                {subscription?.currentPeriodStart &&
                  new Date(subscription.currentPeriodStart).toLocaleDateString()}{' '}
                -{' '}
                {subscription?.currentPeriodEnd &&
                  new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </span>
            </div>

            {subscription?.trialEnd && (
              <div className={styles.detail}>
                <span className={styles.detailLabel}>Trial Ends</span>
                <span className={styles.detailValue}>
                  {new Date(subscription.trialEnd).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          <div className={styles.subscriptionActions}>
            <Button variant="secondary">Change Plan</Button>
            {subscription?.cancelAtPeriodEnd ? (
              <Button>Reactivate</Button>
            ) : (
              <Button variant="danger">Cancel Subscription</Button>
            )}
          </div>
        </Card>
      </div>

      {/* Usage Stats */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Current Usage</h2>
        <div className={styles.usageGrid}>
          <StatCard
            title="API Calls"
            value={usage?.usage.apiCalls.toLocaleString() || '0'}
            description={`${usage?.percentage.apiCalls.toFixed(1)}% of limit`}
            icon="🔌"
            color="blue"
          />
          <StatCard
            title="Storage"
            value={`${(usage?.usage.storage / (1024 * 1024 * 1024)).toFixed(2)} GB`}
            description={`${usage?.percentage.storage.toFixed(1)}% of limit`}
            icon="💾"
            color="purple"
          />
          <StatCard
            title="Members"
            value={usage?.usage.members.toLocaleString() || '0'}
            icon="👥"
            color="green"
          />
        </div>

        {usage?.overage.totalOverageCharge > 0 && (
          <Card className={styles.overageAlert}>
            <div className={styles.alertIcon}>⚠️</div>
            <div>
              <h4>Overage Charges</h4>
              <p>
                You have ${usage.overage.totalOverageCharge.toFixed(2)} in overage charges
                this billing period.
              </p>
            </div>
          </Card>
        )}
      </div>

      {/* Payment Method */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Payment Method</h2>
        <Card className={styles.paymentCard}>
          <div className={styles.paymentMethod}>
            <div className={styles.cardIcon}>💳</div>
            <div className={styles.cardDetails}>
              <div className={styles.cardBrand}>Visa ending in 4242</div>
              <div className={styles.cardExpiry}>Expires 12/2025</div>
            </div>
          </div>
          <Button variant="secondary" size="sm">
            Update
          </Button>
        </Card>
      </div>

      {/* Recent Invoices */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Invoices</h2>
          <Button variant="secondary" size="sm">
            View All
          </Button>
        </div>
        <Card>
          <div className={styles.invoicesList}>
            <div className={styles.invoiceItem}>
              <div>
                <div className={styles.invoiceDate}>Dec 1, 2024</div>
                <div className={styles.invoiceDescription}>Monthly subscription</div>
              </div>
              <div className={styles.invoiceAmount}>$49.99</div>
              <Badge variant="success">Paid</Badge>
            </div>
            <div className={styles.invoiceItem}>
              <div>
                <div className={styles.invoiceDate}>Nov 1, 2024</div>
                <div className={styles.invoiceDescription}>Monthly subscription</div>
              </div>
              <div className={styles.invoiceAmount}>$49.99</div>
              <Badge variant="success">Paid</Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
