import React, { useState } from 'react';
import { Card, Select, Input, Textarea, Button } from '@/components/ui';
import styles from './RequestBuilder.module.css';

export const RequestBuilder: React.FC = () => {
  const [method, setMethod] = useState('GET');
  const [endpoint, setEndpoint] = useState('');
  const [body, setBody] = useState('');

  return (
    <Card className={styles.container}>
      <h3>API Request Builder</h3>
      <div className={styles.form}>
        <Select value={method} onChange={(e) => setMethod(e.target.value)} options={[
          { value: 'GET', label: 'GET' },
          { value: 'POST', label: 'POST' },
          { value: 'PUT', label: 'PUT' },
          { value: 'DELETE', label: 'DELETE' },
        ]} />
        <Input value={endpoint} onChange={(e) => setEndpoint(e.target.value)} placeholder="/api/endpoint" />
        <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="Request body (JSON)" />
        <Button>Send Request</Button>
      </div>
    </Card>
  );
};
