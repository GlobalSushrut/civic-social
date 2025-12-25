import React, { useState } from 'react';
import { Card, Input, Button, Alert, Checkbox } from '@/components/ui';
import styles from './PollCreateForm.module.css';

interface PollCreateFormProps {
  groupId: string;
  onSuccess: (poll: any) => void;
  onCancel?: () => void;
}

export const PollCreateForm: React.FC<PollCreateFormProps> = ({
  groupId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    question: '',
    options: ['', ''],
    allowMultiple: false,
    expiresIn: 7,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, ''],
    });
  };

  const removeOption = (index: number) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== index),
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validOptions = formData.options.filter(o => o.trim());
    if (validOptions.length < 2) {
      setError('Please provide at least 2 options');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/groups/${groupId}/polls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          options: validOptions,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(data.poll);
      } else {
        setError(data.error || 'Failed to create poll');
      }
    } catch (err) {
      setError('Failed to create poll');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Create Poll</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>Question *</label>
          <Input
            value={formData.question}
            onChange={(e) => setFormData({ ...formData, question: e.target.value })}
            placeholder="What would you like to ask?"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Options</label>
          <div className={styles.options}>
            {formData.options.map((option, index) => (
              <div key={index} className={styles.optionRow}>
                <Input
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                />
                {formData.options.length > 2 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    onClick={() => removeOption(index)}
                  >
                    ×
                  </Button>
                )}
              </div>
            ))}
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={addOption}
          >
            + Add Option
          </Button>
        </div>

        <div className={styles.settings}>
          <Checkbox
            checked={formData.allowMultiple}
            onChange={(e) => setFormData({ ...formData, allowMultiple: e.target.checked })}
            label="Allow multiple selections"
          />
          
          <div className={styles.field}>
            <label>Expires in (days)</label>
            <Input
              type="number"
              value={formData.expiresIn}
              onChange={(e) => setFormData({ ...formData, expiresIn: parseInt(e.target.value) })}
              min={1}
              max={30}
            />
          </div>
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            Create Poll
          </Button>
        </div>
      </form>
    </Card>
  );
};
