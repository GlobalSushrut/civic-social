import React, { useRef, useEffect } from 'react';
import { Avatar } from '@/components/ui';
import styles from './MessageList.module.css';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
}

interface MessageListProps {
  messages: Message[];
}

export const MessageList: React.FC<MessageListProps> = ({ messages }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className={styles.container}>
      {messages.map((message, index) => {
        const showAvatar = index === 0 || messages[index - 1].senderId !== message.senderId;
        
        return (
          <div
            key={message.id}
            className={`${styles.message} ${message.isOwn ? styles.own : ''}`}
          >
            {!message.isOwn && showAvatar && (
              <Avatar
                name={message.senderName}
                src={message.senderAvatar}
                size="sm"
              />
            )}
            {!message.isOwn && !showAvatar && <div className={styles.avatarSpacer} />}
            
            <div className={styles.bubble}>
              {!message.isOwn && showAvatar && (
                <div className={styles.senderName}>{message.senderName}</div>
              )}
              <div className={styles.content}>{message.content}</div>
              <div className={styles.timestamp}>
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};
