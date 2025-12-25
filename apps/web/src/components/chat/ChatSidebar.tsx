import React from 'react';
import { Avatar, Badge } from '@/components/ui';
import styles from './ChatSidebar.module.css';

interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  isOnline?: boolean;
}

interface ChatSidebarProps {
  conversations: Conversation[];
  activeId?: string;
  onSelect: (id: string) => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  activeId,
  onSelect,
}) => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Messages</h2>
      </div>

      <div className={styles.list}>
        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            className={`${styles.item} ${activeId === conversation.id ? styles.active : ''}`}
            onClick={() => onSelect(conversation.id)}
          >
            <div className={styles.avatarWrapper}>
              <Avatar name={conversation.name} src={conversation.avatar} size="md" />
              {conversation.isOnline && <div className={styles.onlineIndicator} />}
            </div>

            <div className={styles.content}>
              <div className={styles.top}>
                <span className={styles.name}>{conversation.name}</span>
                <span className={styles.timestamp}>
                  {formatTimestamp(conversation.timestamp)}
                </span>
              </div>
              <div className={styles.bottom}>
                <span className={styles.lastMessage}>{conversation.lastMessage}</span>
                {conversation.unreadCount > 0 && (
                  <Badge variant="danger" className={styles.badge}>
                    {conversation.unreadCount}
                  </Badge>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

function formatTimestamp(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return date.toLocaleDateString();
}
