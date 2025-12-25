import React from 'react';
import { Checkbox } from '@/components/ui';
import styles from './EventSelector.module.css';

interface EventSelectorProps {
  selected: string[];
  onChange: (events: string[]) => void;
}

const WEBHOOK_EVENTS = [
  { value: 'member.created', label: 'Member Created' },
  { value: 'member.updated', label: 'Member Updated' },
  { value: 'post.created', label: 'Post Created' },
  { value: 'post.deleted', label: 'Post Deleted' },
  { value: 'comment.created', label: 'Comment Created' },
];

export const EventSelector: React.FC<EventSelectorProps> = ({ selected, onChange }) => {
  const toggleEvent = (event: string) => {
    if (selected.includes(event)) {
      onChange(selected.filter(e => e !== event));
    } else {
      onChange([...selected, event]);
    }
  };

  return (
    <div className={styles.container}>
      <h4>Webhook Events</h4>
      <div className={styles.events}>
        {WEBHOOK_EVENTS.map(event => (
          <Checkbox
            key={event.value}
            checked={selected.includes(event.value)}
            onChange={() => toggleEvent(event.value)}
            label={event.label}
          />
        ))}
      </div>
    </div>
  );
};
