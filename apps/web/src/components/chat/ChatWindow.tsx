import React, { useState } from 'react';
import { Card, Avatar } from '@/components/ui';
import styles from './ChatWindow.module.css';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
}

interface ChatWindowProps {
  conversationId: string;
  messages: Message[];
  onSendMessage: (content: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversationId,
  messages,
  onSendMessage,
}) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  return (
    <Card className={styles.container}>
      <div className={styles.messages}>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`${styles.message} ${message.isOwn ? styles.own : ''}`}
          >
            {!message.isOwn && (
              <Avatar name={message.senderName} size="sm" />
            )}
            <div className={styles.bubble}>
              {!message.isOwn && (
                <div className={styles.senderName}>{message.senderName}</div>
              )}
              <div className={styles.content}>{message.content}</div>
              <div className={styles.timestamp}>
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.inputArea}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
          className={styles.input}
        />
        <button onClick={handleSend} className={styles.sendButton}>
          Send
        </button>
      </div>
    </Card>
  );
};
