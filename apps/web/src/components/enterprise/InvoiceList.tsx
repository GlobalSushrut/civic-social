import React, { useState, useEffect } from 'react';
import { Card, Badge, Button } from '@/components/ui';
import styles from './InvoiceList.module.css';

interface Invoice {
  id: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status: string;
  dueDate: Date;
  paidAt?: Date;
  invoicePdf?: string;
  createdAt: Date;
}

interface InvoiceListProps {
  customerId: string;
  limit?: number;
}

export const InvoiceList: React.FC<InvoiceListProps> = ({
  customerId,
  limit = 10,
}) => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, [customerId]);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/subscription/invoices/${customerId}?limit=${limit}`,
      );
      const data = await response.json();

      if (data.success) {
        setInvoices(data.invoices);
      }
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge variant="success">Paid</Badge>;
      case 'open':
        return <Badge variant="warning">Open</Badge>;
      case 'void':
        return <Badge variant="default">Void</Badge>;
      case 'uncollectible':
        return <Badge variant="danger">Uncollectible</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleDownload = (invoiceId: string) => {
    window.open(`/api/subscription/invoice/${invoiceId}/pdf`, '_blank');
  };

  if (loading) {
    return <div className={styles.loading}>Loading invoices...</div>;
  }

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Invoices</h3>
      </div>

      {invoices.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📄</span>
          <p>No invoices yet</p>
        </div>
      ) : (
        <div className={styles.invoicesList}>
          {invoices.map((invoice) => (
            <div key={invoice.id} className={styles.invoiceItem}>
              <div className={styles.invoiceMain}>
                <div className={styles.invoiceInfo}>
                  <div className={styles.invoiceNumber}>
                    {invoice.invoiceNumber}
                  </div>
                  <div className={styles.invoiceDate}>
                    {new Date(invoice.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className={styles.invoiceAmount}>
                  ${invoice.amount.toFixed(2)} {invoice.currency.toUpperCase()}
                </div>

                {getStatusBadge(invoice.status)}
              </div>

              <div className={styles.invoiceActions}>
                {invoice.status === 'paid' && invoice.paidAt && (
                  <span className={styles.paidDate}>
                    Paid on {new Date(invoice.paidAt).toLocaleDateString()}
                  </span>
                )}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleDownload(invoice.id)}
                >
                  Download
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
