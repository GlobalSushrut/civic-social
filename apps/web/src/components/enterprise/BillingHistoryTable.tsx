import React, { useState } from 'react';
import { Card, Badge, Button } from '@/components/ui';
import styles from './BillingHistoryTable.module.css';

interface Transaction {
  id: string;
  type: 'charge' | 'refund' | 'credit';
  amount: number;
  currency: string;
  status: 'succeeded' | 'failed' | 'pending';
  description: string;
  date: Date;
  invoiceId?: string;
}

interface BillingHistoryTableProps {
  customerId: string;
}

export const BillingHistoryTable: React.FC<BillingHistoryTableProps> = ({
  customerId,
}) => {
  const [transactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'charge',
      amount: 49.99,
      currency: 'usd',
      status: 'succeeded',
      description: 'Monthly subscription',
      date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      invoiceId: 'inv_123',
    },
    {
      id: '2',
      type: 'charge',
      amount: 49.99,
      currency: 'usd',
      status: 'succeeded',
      description: 'Monthly subscription',
      date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      invoiceId: 'inv_122',
    },
  ]);

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'charge':
        return <Badge variant="info">Charge</Badge>;
      case 'refund':
        return <Badge variant="warning">Refund</Badge>;
      case 'credit':
        return <Badge variant="success">Credit</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'succeeded':
        return <Badge variant="success">Succeeded</Badge>;
      case 'failed':
        return <Badge variant="danger">Failed</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Billing History</h3>

      <div className={styles.table}>
        <div className={styles.header}>
          <div className={styles.headerCell}>Date</div>
          <div className={styles.headerCell}>Description</div>
          <div className={styles.headerCell}>Type</div>
          <div className={styles.headerCell}>Amount</div>
          <div className={styles.headerCell}>Status</div>
          <div className={styles.headerCell}>Actions</div>
        </div>

        <div className={styles.body}>
          {transactions.map((transaction) => (
            <div key={transaction.id} className={styles.row}>
              <div className={styles.cell}>
                {new Date(transaction.date).toLocaleDateString()}
              </div>
              <div className={styles.cell}>{transaction.description}</div>
              <div className={styles.cell}>{getTypeBadge(transaction.type)}</div>
              <div className={styles.cell}>
                <strong>
                  ${transaction.amount.toFixed(2)} {transaction.currency.toUpperCase()}
                </strong>
              </div>
              <div className={styles.cell}>{getStatusBadge(transaction.status)}</div>
              <div className={styles.cell}>
                {transaction.invoiceId && (
                  <Button size="sm" variant="secondary">
                    View Invoice
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {transactions.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📋</span>
          <p>No transactions yet</p>
        </div>
      )}
    </Card>
  );
};
