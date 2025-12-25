'use client';

import { BillingDashboard } from '@/components/enterprise';
import styles from './billing.module.css';

export default function BillingPage() {
  const groupId = 'demo-group-id'; // Replace with actual group ID

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Billing & Subscription</h1>
        <p className={styles.subtitle}>
          Manage your subscription, payment methods, and invoices
        </p>
      </div>

      <BillingDashboard groupId={groupId} />
    </div>
  );
}
