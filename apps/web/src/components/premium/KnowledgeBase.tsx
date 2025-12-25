import React from 'react';
import { Card, Input } from '@/components/ui';
import styles from './KnowledgeBase.module.css';

interface Article {
  id: string;
  title: string;
  category: string;
}

export const KnowledgeBase: React.FC = () => {
  const articles: Article[] = [
    { id: '1', title: 'Getting Started', category: 'Basics' },
    { id: '2', title: 'Managing Members', category: 'Groups' },
  ];

  return (
    <Card className={styles.container}>
      <h2>Knowledge Base</h2>
      <Input placeholder="Search articles..." />
      <div className={styles.articles}>
        {articles.map((article) => (
          <div key={article.id} className={styles.article}>
            <h4>{article.title}</h4>
            <span className={styles.category}>{article.category}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};
