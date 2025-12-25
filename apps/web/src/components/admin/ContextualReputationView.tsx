import React, { useState, useEffect } from 'react';
import { apiFetch } from '@/lib/apiClient';
import styles from './ContextualReputationView.module.css';

interface ContextualReputationViewProps {
  entityType: 'admin' | 'group';
  entityId: string;
  initialContextId?: string;
}

interface ReputationDimension {
  value: number;
  confidence: number;
  weight: number;
}

interface ReputationContext {
  id: string;
  code: string;
  name: string;
  description?: string;
  contextType: string;
}

interface ContextualReputation {
  trustScore: number;
  confidence: number;
  dimensions: Record<string, ReputationDimension>;
  context: ReputationContext;
}

const ContextualReputationView: React.FC<ContextualReputationViewProps> = ({
  entityType,
  entityId,
  initialContextId,
}) => {
  const [reputation, setReputation] = useState<ContextualReputation | null>(null);
  const [contexts, setContexts] = useState<ReputationContext[]>([]);
  const [selectedContextId, setSelectedContextId] = useState<string>(initialContextId || '');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch available contexts
  useEffect(() => {
    const fetchContexts = async () => {
      try {
        const data = await apiFetch<ReputationContext[]>('/reputation-kernel/contexts');
        setContexts(data);
        
        // If no initial context is set, use the first one
        if (!initialContextId && data.length > 0) {
          setSelectedContextId(data[0].id);
        }
      } catch (err) {
        setError('Failed to load contexts');
        console.error(err);
      }
    };

    fetchContexts();
  }, [initialContextId]);

  // Fetch reputation when context changes
  useEffect(() => {
    if (!selectedContextId) return;

    const fetchReputation = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiFetch<ContextualReputation>(
          `/reputation-kernel/contextual/${entityType}/${entityId}`,
          { query: { contextId: selectedContextId } },
        );
        setReputation(data);
      } catch (err) {
        setError('Failed to load reputation data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReputation();
  }, [entityType, entityId, selectedContextId]);

  // Get reputation band color
  const getBandColor = (score: number): string => {
    if (score >= 90) return '#4CAF50'; // S - Green
    if (score >= 75) return '#8BC34A'; // A - Light Green
    if (score >= 60) return '#FFEB3B'; // B - Yellow
    if (score >= 40) return '#FF9800'; // C - Orange
    return '#F44336'; // D - Red
  };

  // Get reputation band
  const getReputationBand = (score: number): string => {
    if (score >= 90) return 'S';
    if (score >= 75) return 'A';
    if (score >= 60) return 'B';
    if (score >= 40) return 'C';
    return 'D';
  };

  // Get confidence description
  const getConfidenceDescription = (confidence: number): string => {
    if (confidence >= 0.9) return 'Very High';
    if (confidence >= 0.7) return 'High';
    if (confidence >= 0.5) return 'Moderate';
    if (confidence >= 0.3) return 'Low';
    return 'Very Low';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Contextual Reputation</h2>
        <div className={styles.contextSelector}>
          <label htmlFor="context-select">Context:</label>
          <select
            id="context-select"
            value={selectedContextId}
            onChange={(e) => setSelectedContextId(e.target.value)}
            disabled={loading}
          >
            {contexts.map((context) => (
              <option key={context.id} value={context.id}>
                {context.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className={styles.loading}>Loading...</div>}
      
      {error && <div className={styles.error}>{error}</div>}

      {reputation && !loading && !error && (
        <div className={styles.reputationCard}>
          <div className={styles.scoreSection}>
            <div
              className={styles.scoreCircle}
              style={{ backgroundColor: getBandColor(reputation.trustScore) }}
            >
              <div className={styles.band}>{getReputationBand(reputation.trustScore)}</div>
              <div className={styles.score}>{Math.round(reputation.trustScore)}</div>
            </div>
            <div className={styles.confidenceBar}>
              <div className={styles.confidenceLabel}>
                Confidence: {getConfidenceDescription(reputation.confidence)}
              </div>
              <div className={styles.confidenceTrack}>
                <div
                  className={styles.confidenceFill}
                  style={{ width: `${reputation.confidence * 100}%` }}
                />
              </div>
              <div className={styles.confidenceValue}>
                {Math.round(reputation.confidence * 100)}%
              </div>
            </div>
          </div>

          <div className={styles.contextInfo}>
            <h3>Context: {reputation.context.name}</h3>
            {reputation.context.description && (
              <p className={styles.contextDescription}>{reputation.context.description}</p>
            )}
            <div className={styles.contextType}>Type: {reputation.context.contextType}</div>
          </div>

          <div className={styles.dimensionsSection}>
            <h3>Dimensions</h3>
            <table className={styles.dimensionsTable}>
              <thead>
                <tr>
                  <th>Dimension</th>
                  <th>Value</th>
                  <th>Weight</th>
                  <th>Confidence</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(reputation.dimensions).map(([code, dimension]) => (
                  <tr key={code}>
                    <td>{code.replace(/_/g, ' ')}</td>
                    <td>
                      <div className={styles.dimensionValueBar}>
                        <div
                          className={styles.dimensionValueFill}
                          style={{
                            width: `${dimension.value}%`,
                            backgroundColor: getBandColor(dimension.value),
                          }}
                        />
                        <span>{Math.round(dimension.value)}</span>
                      </div>
                    </td>
                    <td>{dimension.weight.toFixed(2)}</td>
                    <td>
                      <div className={styles.confidencePill} title={`${Math.round(dimension.confidence * 100)}%`}>
                        <div
                          className={styles.confidencePillFill}
                          style={{ width: `${dimension.confidence * 100}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContextualReputationView;
