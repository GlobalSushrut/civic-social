import React, { useState } from 'react';
import styles from './ReputationSettings.module.css';

interface ReputationSettingsProps {
  entityType: 'admin' | 'group';
}

export const ReputationSettings: React.FC<ReputationSettingsProps> = ({ entityType }) => {
  const [settings, setSettings] = useState({
    // Admin reputation weights
    adminWeights: {
      approvalAccuracy: 35,
      disputeOutcome: 25,
      responseTime: 20,
      evidenceQuality: 20,
    },
    // Group reputation weights
    groupWeights: {
      contentHealth: 65,
      governance: 35,
    },
    // Content health sub-weights
    contentHealthWeights: {
      memberConfirmation: 45,
      disputeRate: 30,
      repeatOffenders: 25,
    },
    // Governance sub-weights
    governanceWeights: {
      moderatorDiversity: 60,
      stability: 40,
    },
    // Decay settings
    decayFactor: 0.01, // Lambda days
    confidenceGrowth: 0.05, // K factor
    // Thresholds
    minDecisionsForConfidence: 20,
    minPostsForConfidence: 50,
  });

  const handleWeightChange = (category: string, field: string, value: number) => {
    setSettings(prev => {
      // Create a new object to avoid mutating the previous state
      const newSettings = { ...prev };
      
      // Handle each category specifically to avoid type errors
      if (category === 'adminWeights') {
        newSettings.adminWeights = {
          ...prev.adminWeights,
          [field]: value,
        };
      } else if (category === 'groupWeights') {
        newSettings.groupWeights = {
          ...prev.groupWeights,
          [field]: value,
        };
      } else if (category === 'contentHealthWeights') {
        newSettings.contentHealthWeights = {
          ...prev.contentHealthWeights,
          [field]: value,
        };
      } else if (category === 'governanceWeights') {
        newSettings.governanceWeights = {
          ...prev.governanceWeights,
          [field]: value,
        };
      }
      
      return newSettings;
    });
  };

  const handleSettingChange = (field: string, value: number) => {
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const saveSettings = async () => {
    try {
      // In a real implementation, this would be an API call
      // await fetch('/api/reputation-kernel/settings', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(settings),
      // });
      
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings');
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Reputation Kernel Settings</h2>
      <p className={styles.description}>
        Configure how the reputation kernel calculates trust scores for {entityType === 'admin' ? 'admins' : 'groups'}.
      </p>

      {entityType === 'admin' && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Admin Reputation Weights</h3>
          <p className={styles.sectionDescription}>
            Adjust the importance of each factor in calculating admin reputation scores.
            Total should equal 100%.
          </p>
          
          <div className={styles.weightGrid}>
            <WeightSlider
              label="Approval Accuracy"
              value={settings.adminWeights.approvalAccuracy}
              onChange={(value) => handleWeightChange('adminWeights', 'approvalAccuracy', value)}
              description="How often admin decisions are later confirmed as correct"
            />
            <WeightSlider
              label="Dispute Outcomes"
              value={settings.adminWeights.disputeOutcome}
              onChange={(value) => handleWeightChange('adminWeights', 'disputeOutcome', value)}
              description="How often disputes are resolved in admin's favor"
            />
            <WeightSlider
              label="Response Time"
              value={settings.adminWeights.responseTime}
              onChange={(value) => handleWeightChange('adminWeights', 'responseTime', value)}
              description="How quickly admin responds to moderation needs"
            />
            <WeightSlider
              label="Evidence Quality"
              value={settings.adminWeights.evidenceQuality}
              onChange={(value) => handleWeightChange('adminWeights', 'evidenceQuality', value)}
              description="Quality of evidence provided in moderation decisions"
            />
          </div>
          
          <div className={styles.totalWeight}>
            Total: {Object.values(settings.adminWeights).reduce((sum, val) => sum + val, 0)}%
          </div>
        </div>
      )}

      {entityType === 'group' && (
        <>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Group Reputation Weights</h3>
            <p className={styles.sectionDescription}>
              Adjust the importance of each category in calculating group reputation scores.
              Total should equal 100%.
            </p>
            
            <div className={styles.weightGrid}>
              <WeightSlider
                label="Content Health"
                value={settings.groupWeights.contentHealth}
                onChange={(value) => handleWeightChange('groupWeights', 'contentHealth', value)}
                description="Quality and health of content in the group"
              />
              <WeightSlider
                label="Governance"
                value={settings.groupWeights.governance}
                onChange={(value) => handleWeightChange('groupWeights', 'governance', value)}
                description="Quality of group governance and moderation"
              />
            </div>
            
            <div className={styles.totalWeight}>
              Total: {Object.values(settings.groupWeights).reduce((sum, val) => sum + val, 0)}%
            </div>
          </div>
          
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Content Health Sub-weights</h3>
            <p className={styles.sectionDescription}>
              Adjust the importance of each factor within the Content Health category.
              Total should equal 100%.
            </p>
            
            <div className={styles.weightGrid}>
              <WeightSlider
                label="Member Confirmation"
                value={settings.contentHealthWeights.memberConfirmation}
                onChange={(value) => handleWeightChange('contentHealthWeights', 'memberConfirmation', value)}
                description="Percentage of posts confirmed by members"
              />
              <WeightSlider
                label="Dispute Rate"
                value={settings.contentHealthWeights.disputeRate}
                onChange={(value) => handleWeightChange('contentHealthWeights', 'disputeRate', value)}
                description="Rate of disputes per 1,000 posts (inverse)"
              />
              <WeightSlider
                label="Repeat Offenders"
                value={settings.contentHealthWeights.repeatOffenders}
                onChange={(value) => handleWeightChange('contentHealthWeights', 'repeatOffenders', value)}
                description="Percentage of users with multiple violations (inverse)"
              />
            </div>
            
            <div className={styles.totalWeight}>
              Total: {Object.values(settings.contentHealthWeights).reduce((sum, val) => sum + val, 0)}%
            </div>
          </div>
          
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Governance Sub-weights</h3>
            <p className={styles.sectionDescription}>
              Adjust the importance of each factor within the Governance category.
              Total should equal 100%.
            </p>
            
            <div className={styles.weightGrid}>
              <WeightSlider
                label="Moderator Diversity"
                value={settings.governanceWeights.moderatorDiversity}
                onChange={(value) => handleWeightChange('governanceWeights', 'moderatorDiversity', value)}
                description="Diversity of moderation actions across moderators"
              />
              <WeightSlider
                label="Stability"
                value={settings.governanceWeights.stability}
                onChange={(value) => handleWeightChange('governanceWeights', 'stability', value)}
                description="Age and consistency of the group"
              />
            </div>
            
            <div className={styles.totalWeight}>
              Total: {Object.values(settings.governanceWeights).reduce((sum, val) => sum + val, 0)}%
            </div>
          </div>
        </>
      )}

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Advanced Settings</h3>
        <p className={styles.sectionDescription}>
          Configure time decay and confidence parameters.
        </p>
        
        <div className={styles.advancedGrid}>
          <NumberInput
            label="Time Decay Factor (λ)"
            value={settings.decayFactor}
            onChange={(value) => handleSettingChange('decayFactor', value)}
            min={0.001}
            max={0.1}
            step={0.001}
            description="How quickly older events lose weight (higher = faster decay)"
          />
          <NumberInput
            label="Confidence Growth Factor (k)"
            value={settings.confidenceGrowth}
            onChange={(value) => handleSettingChange('confidenceGrowth', value)}
            min={0.01}
            max={0.2}
            step={0.01}
            description="How quickly confidence grows with more data points"
          />
          <NumberInput
            label="Min Decisions for Confidence"
            value={settings.minDecisionsForConfidence}
            onChange={(value) => handleSettingChange('minDecisionsForConfidence', value)}
            min={5}
            max={100}
            step={1}
            description="Minimum decisions needed for full admin confidence"
          />
          <NumberInput
            label="Min Posts for Confidence"
            value={settings.minPostsForConfidence}
            onChange={(value) => handleSettingChange('minPostsForConfidence', value)}
            min={10}
            max={200}
            step={5}
            description="Minimum posts needed for full group confidence"
          />
        </div>
      </div>

      <div className={styles.actions}>
        <button className={styles.saveButton} onClick={saveSettings}>
          Save Settings
        </button>
        <button className={styles.resetButton} onClick={() => window.location.reload()}>
          Reset
        </button>
      </div>
    </div>
  );
};

interface WeightSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  description: string;
}

const WeightSlider: React.FC<WeightSliderProps> = ({ label, value, onChange, description }) => {
  return (
    <div className={styles.weightSlider}>
      <div className={styles.weightHeader}>
        <label className={styles.weightLabel}>{label}</label>
        <span className={styles.weightValue}>{value}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className={styles.slider}
      />
      <p className={styles.weightDescription}>{description}</p>
    </div>
  );
};

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  description: string;
}

const NumberInput: React.FC<NumberInputProps> = ({ label, value, onChange, min, max, step, description }) => {
  return (
    <div className={styles.numberInput}>
      <label className={styles.inputLabel}>{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={styles.input}
      />
      <p className={styles.inputDescription}>{description}</p>
    </div>
  );
};
