import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import styles from './ExpenseCard.module.css';

export interface ExpenseCardProps {
  id: string;
  title: string;
  description: string;
  amount: number;
  currency: string;
  category: string;
  submittedBy: string;
  submittedByAvatar?: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  approvedBy?: string;
  approvedAt?: string;
  receiptUrl?: string;
  budgetCategory: string;
  onClick?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
}

export const ExpenseCard: React.FC<ExpenseCardProps> = ({
  id,
  title,
  description,
  amount,
  currency,
  category,
  submittedBy,
  submittedByAvatar,
  submittedAt,
  status,
  approvedBy,
  approvedAt,
  receiptUrl,
  budgetCategory,
  onClick,
  onApprove,
  onReject,
}) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'approved':
        return <Badge variant="success" size="sm" icon="✓">Approved</Badge>;
      case 'rejected':
        return <Badge variant="danger" size="sm" icon="✗">Rejected</Badge>;
      case 'paid':
        return <Badge variant="info" size="sm" icon="💰">Paid</Badge>;
      default:
        return <Badge variant="warning" size="sm" icon="⏳">Pending</Badge>;
    }
  };

  const formatAmount = () => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.category}>
            <span className={styles.categoryIcon}>📁</span>
            {budgetCategory} • {category}
          </p>
        </div>
        {getStatusBadge()}
      </div>

      <div className={styles.amount}>
        <span className={styles.amountValue}>{formatAmount()}</span>
      </div>

      <p className={styles.description}>{description}</p>

      {receiptUrl && (
        <div className={styles.receipt}>
          <span className={styles.receiptIcon}>📄</span>
          <span className={styles.receiptLabel}>Receipt attached</span>
        </div>
      )}

      <div className={styles.meta}>
        <div className={styles.submitter}>
          <Avatar src={submittedByAvatar} name={submittedBy} size="sm" />
          <div className={styles.submitterInfo}>
            <span className={styles.submitterLabel}>Submitted by</span>
            <span className={styles.submitterName}>{submittedBy}</span>
            <span className={styles.submitterDate}>{submittedAt}</span>
          </div>
        </div>

        {approvedBy && (
          <div className={styles.approval}>
            <span className={styles.approvalLabel}>Approved by</span>
            <span className={styles.approvalName}>{approvedBy}</span>
            <span className={styles.approvalDate}>{approvedAt}</span>
          </div>
        )}
      </div>

      {status === 'pending' && (onApprove || onReject) && (
        <div className={styles.actions}>
          {onReject && (
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                onReject();
              }}
            >
              Reject
            </Button>
          )}
          {onApprove && (
            <Button
              variant="success"
              onClick={(e) => {
                e.stopPropagation();
                onApprove();
              }}
            >
              Approve
            </Button>
          )}
        </div>
      )}
    </Card>
  );
};
