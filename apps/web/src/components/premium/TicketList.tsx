import React from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './TicketList.module.css';

interface Ticket {
  id: string;
  subject: string;
  status: 'open' | 'closed' | 'pending';
  createdAt: Date;
}

interface TicketListProps {
  tickets: Ticket[];
}

export const TicketList: React.FC<TicketListProps> = ({ tickets }) => {
  return (
    <Card className={styles.container}>
      <h3>Support Tickets</h3>
      <div className={styles.list}>
        {tickets.map((ticket) => (
          <div key={ticket.id} className={styles.item}>
            <div>
              <div className={styles.subject}>{ticket.subject}</div>
              <div className={styles.date}>{new Date(ticket.createdAt).toLocaleDateString()}</div>
            </div>
            <Badge variant={ticket.status === 'open' ? 'info' : 'success'}>{ticket.status}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
};
