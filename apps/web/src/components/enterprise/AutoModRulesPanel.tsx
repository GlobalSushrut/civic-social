import React, { useState } from 'react';
import { Card, Button, Input, Select, Checkbox } from '@/components/ui';
import styles from './AutoModRulesPanel.module.css';

interface AutoModRule {
  id: string;
  type: 'spam' | 'profanity' | 'rate_limit' | 'keyword';
  action: 'flag' | 'remove' | 'ban' | 'notify';
  config: Record<string, any>;
  enabled: boolean;
}

interface AutoModRulesPanelProps {
  groupId: string;
}

export const AutoModRulesPanel: React.FC<AutoModRulesPanelProps> = ({ groupId }) => {
  const [rules, setRules] = useState<AutoModRule[]>([
    {
      id: '1',
      type: 'spam',
      action: 'flag',
      config: { threshold: 3 },
      enabled: true,
    },
  ]);
  const [showAddRule, setShowAddRule] = useState(false);
  const [newRule, setNewRule] = useState({
    type: 'spam' as const,
    action: 'flag' as const,
    config: {},
  });

  const handleAddRule = () => {
    const rule: AutoModRule = {
      id: Date.now().toString(),
      ...newRule,
      enabled: true,
    };
    setRules([...rules, rule]);
    setShowAddRule(false);
    setNewRule({ type: 'spam', action: 'flag', config: {} });
  };

  const toggleRule = (id: string) => {
    setRules(rules.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Auto-Moderation Rules</h2>
        <Button onClick={() => setShowAddRule(!showAddRule)}>
          {showAddRule ? 'Cancel' : 'Add Rule'}
        </Button>
      </div>

      {showAddRule && (
        <Card className={styles.addRuleCard}>
          <h3 className={styles.cardTitle}>Create New Rule</h3>
          
          <div className={styles.form}>
            <div className={styles.field}>
              <label>Rule Type</label>
              <Select
                value={newRule.type}
                onChange={(e) => setNewRule({ ...newRule, type: e.target.value as any })}
                options={[
                  { value: 'spam', label: 'Spam Detection' },
                  { value: 'profanity', label: 'Profanity Filter' },
                  { value: 'rate_limit', label: 'Rate Limiting' },
                  { value: 'keyword', label: 'Keyword Blocking' },
                ]}
              />
            </div>

            <div className={styles.field}>
              <label>Action</label>
              <Select
                value={newRule.action}
                onChange={(e) => setNewRule({ ...newRule, action: e.target.value as any })}
                options={[
                  { value: 'flag', label: 'Flag for Review' },
                  { value: 'remove', label: 'Auto Remove' },
                  { value: 'ban', label: 'Ban User' },
                  { value: 'notify', label: 'Notify Moderators' },
                ]}
              />
            </div>

            <Button onClick={handleAddRule}>Create Rule</Button>
          </div>
        </Card>
      )}

      <div className={styles.rulesList}>
        {rules.map((rule) => (
          <Card key={rule.id} className={styles.ruleCard}>
            <div className={styles.ruleHeader}>
              <Checkbox
                checked={rule.enabled}
                onChange={() => toggleRule(rule.id)}
                label=""
              />
              <div className={styles.ruleInfo}>
                <div className={styles.ruleType}>
                  {rule.type.replace(/_/g, ' ')}
                </div>
                <div className={styles.ruleAction}>
                  Action: {rule.action}
                </div>
              </div>
              <Button
                size="sm"
                variant="danger"
                onClick={() => deleteRule(rule.id)}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
