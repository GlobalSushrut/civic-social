import React, { useState } from 'react';
import { Card, Input, Textarea, Select, Button, Alert } from '@/components/ui';
import styles from './SupportTicketForm.module.css';

export const SupportTicketForm: React.FC = () => {
  const [formData, setFormData] = useState({ subject: '', description: '', priority: 'medium' });
  const [loading, setLoading] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Submit logic
    setLoading(false);
  };

  return (
    <Card className={styles.container}>
      <h2>Create Support Ticket</h2>
      <form onSubmit={handleSubmit} className={styles.form}>
        <Input
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          placeholder="Subject"
          required
        />
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={6}
          placeholder="Describe your issue..."
          required
        />
        <Select
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
        />
        <Button type="submit" loading={loading}>Submit Ticket</Button>
      </form>
    </Card>
  );
};
