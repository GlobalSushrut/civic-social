import React, { useState } from 'react';
import { Card, Button, Input, Alert } from '@/components/ui';
import styles from './PaymentMethodForm.module.css';

interface PaymentMethodFormProps {
  customerId: string;
  onSuccess: () => void;
  onCancel?: () => void;
}

export const PaymentMethodForm: React.FC<PaymentMethodFormProps> = ({
  customerId,
  onSuccess,
  onCancel,
}) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ').substr(0, 19);
  };

  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.substr(0, 2) + '/' + cleaned.substr(2, 2);
    }
    return cleaned;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // In production, use Stripe Elements or similar
      const response = await fetch('/api/subscription/payment-methods', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          paymentMethodId: 'pm_mock_' + Date.now(), // Mock payment method
          setAsDefault: true,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess();
      } else {
        setError(data.error || 'Failed to add payment method');
      }
    } catch (err) {
      setError('Failed to add payment method');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Add Payment Method</h3>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Cardholder Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Card Number</label>
          <Input
            value={cardNumber}
            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            required
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.label}>Expiry Date</label>
            <Input
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              placeholder="MM/YY"
              maxLength={5}
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>CVC</label>
            <Input
              value={cvc}
              onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').substr(0, 4))}
              placeholder="123"
              maxLength={4}
              required
            />
          </div>
        </div>

        <div className={styles.security}>
          <span className={styles.securityIcon}>🔒</span>
          <span className={styles.securityText}>
            Your payment information is encrypted and secure
          </span>
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            Add Payment Method
          </Button>
        </div>
      </form>
    </Card>
  );
};
