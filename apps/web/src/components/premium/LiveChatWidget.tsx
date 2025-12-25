import React, { useState } from 'react';
import styles from './LiveChatWidget.module.css';

export const LiveChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <>
      {isOpen && (
        <div className={styles.widget}>
          <div className={styles.header}>
            <span>Live Support</span>
            <button onClick={() => setIsOpen(false)}>×</button>
          </div>
          <div className={styles.messages}>
            <div className={styles.message}>How can we help you today?</div>
          </div>
          <div className={styles.input}>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
            />
            <button>Send</button>
          </div>
        </div>
      )}
      <button className={styles.trigger} onClick={() => setIsOpen(!isOpen)}>
        💬
      </button>
    </>
  );
};
