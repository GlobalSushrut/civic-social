import React from 'react';
import { Card, Button, Badge } from '@/components/ui';
import styles from './ReceiptPage.module.css';

interface ReceiptPageProps {
  transactionId: string;
  amount: number;
  currency: string;
  date: Date;
  description: string;
  paymentMethod: string;
  billingAddress?: {
    name: string;
    line1: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
}

export const ReceiptPage: React.FC<ReceiptPageProps> = ({
  transactionId,
  amount,
  currency,
  date,
  description,
  paymentMethod,
  billingAddress,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Generate PDF
    console.log('Download receipt');
  };

  return (
    <div className={styles.container}>
      <Card className={styles.receipt}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <h1>Your Company</h1>
          </div>
          <Badge variant="success" className={styles.paidBadge}>
            PAID
          </Badge>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Receipt</h2>
          <div className={styles.receiptInfo}>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Receipt #</span>
              <span className={styles.infoValue}>{transactionId}</span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Date</span>
              <span className={styles.infoValue}>
                {new Date(date).toLocaleDateString()}
              </span>
            </div>
            <div className={styles.infoRow}>
              <span className={styles.infoLabel}>Payment Method</span>
              <span className={styles.infoValue}>{paymentMethod}</span>
            </div>
          </div>
        </div>

        {billingAddress && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Billing Address</h3>
            <div className={styles.address}>
              <div>{billingAddress.name}</div>
              <div>{billingAddress.line1}</div>
              <div>
                {billingAddress.city}, {billingAddress.state}{' '}
                {billingAddress.postal_code}
              </div>
              <div>{billingAddress.country}</div>
            </div>
          </div>
        )}

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Items</h3>
          <div className={styles.items}>
            <div className={styles.item}>
              <span className={styles.itemDescription}>{description}</span>
              <span className={styles.itemAmount}>
                ${amount.toFixed(2)} {currency.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.total}>
          <span className={styles.totalLabel}>Total Paid</span>
          <span className={styles.totalAmount}>
            ${amount.toFixed(2)} {currency.toUpperCase()}
          </span>
        </div>

        <div className={styles.footer}>
          <p className={styles.footerText}>
            Thank you for your business! If you have any questions, please contact
            support@example.com
          </p>
        </div>
      </Card>

      <div className={styles.actions}>
        <Button variant="secondary" onClick={handlePrint}>
          Print Receipt
        </Button>
        <Button onClick={handleDownload}>Download PDF</Button>
      </div>
    </div>
  );
};
