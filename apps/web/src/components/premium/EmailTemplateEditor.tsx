import React, { useState } from 'react';
import { Card, Input, Textarea, Button, Alert } from '@/components/ui';
import styles from './EmailTemplateEditor.module.css';

interface EmailTemplateEditorProps {
  templateId?: string;
  initialData?: any;
  onSave: (template: any) => void;
}

export const EmailTemplateEditor: React.FC<EmailTemplateEditorProps> = ({
  templateId,
  initialData,
  onSave,
}) => {
  const [template, setTemplate] = useState(initialData || {
    name: '',
    subject: '',
    body: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      const url = templateId ? `/api/templates/${templateId}` : '/api/templates';
      const response = await fetch(url, {
        method: templateId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(template),
      });
      const data = await response.json();
      if (data.success) onSave(data.template);
      else setError(data.error || 'Failed to save');
    } catch (err) {
      setError('Failed to save template');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Email Template Editor</h2>
      {error && <Alert variant="danger">{error}</Alert>}
      <div className={styles.form}>
        <Input
          value={template.name}
          onChange={(e) => setTemplate({ ...template, name: e.target.value })}
          placeholder="Template name"
        />
        <Input
          value={template.subject}
          onChange={(e) => setTemplate({ ...template, subject: e.target.value })}
          placeholder="Email subject"
        />
        <Textarea
          value={template.body}
          onChange={(e) => setTemplate({ ...template, body: e.target.value })}
          rows={15}
          placeholder="Email body..."
        />
        <Button onClick={handleSave} loading={loading}>Save Template</Button>
      </div>
    </Card>
  );
};
