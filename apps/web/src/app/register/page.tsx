'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button, Input, Textarea, Alert, Stepper } from '@/components/ui';
import styles from './register.module.css';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [seedPhrase, setSeedPhrase] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const steps = [
    { label: 'Profile', description: 'Basic information' },
    { label: 'Seed Phrase', description: 'Generate your keys' },
    { label: 'Backup', description: 'Save your seed phrase' },
    { label: 'Verify', description: 'Confirm backup' },
  ];

  const generateSeedPhrase = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/generate-seed', {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        setSeedPhrase(data.seedPhrase);
        setStep(1);
      }
    } catch (err) {
      setError('Failed to generate seed phrase');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      // Derive keys from seed phrase
      const keysResponse = await fetch('/api/auth/derive-keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seedPhrase }),
      });
      const keysData = await keysResponse.json();

      // Register with backend
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicKey: keysData.publicKey,
          address: keysData.address,
          displayName,
        }),
      });

      const data = await response.json();
      if (data.success) {
        router.push('/onboarding');
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (err) {
      setError('Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const copySeedPhrase = () => {
    navigator.clipboard.writeText(seedPhrase);
  };

  const downloadSeedPhrase = () => {
    const blob = new Blob([seedPhrase], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'civic-seed-phrase.txt';
    a.click();
  };

  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Join the civic network</p>
        </div>

        <Card className={styles.card}>
          <Stepper steps={steps} currentStep={step} />

          {error && <Alert variant="danger">{error}</Alert>}

          {step === 0 && (
            <div className={styles.stepContent}>
              <h3>Profile Information</h3>
              <Input
                label="Display Name"
                placeholder="Enter your name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
              <Button
                onClick={generateSeedPhrase}
                loading={loading}
                disabled={!displayName}
                fullWidth
              >
                Continue
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className={styles.stepContent}>
              <Alert variant="warning">
                <strong>Important:</strong> Your seed phrase is the only way to recover your account. Never share it with anyone.
              </Alert>
              
              <div className={styles.seedPhrase}>
                {seedPhrase.split(' ').map((word, i) => (
                  <div key={i} className={styles.seedWord}>
                    <span className={styles.wordNumber}>{i + 1}</span>
                    <span className={styles.word}>{word}</span>
                  </div>
                ))}
              </div>

              <div className={styles.actions}>
                <Button variant="secondary" onClick={copySeedPhrase}>
                  Copy
                </Button>
                <Button variant="secondary" onClick={downloadSeedPhrase}>
                  Download
                </Button>
                <Button onClick={() => setStep(2)}>
                  I've Saved It
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className={styles.stepContent}>
              <h3>Verify Seed Phrase</h3>
              <p>Please enter your seed phrase to confirm you saved it:</p>
              
              <Textarea
                label="Seed Phrase"
                placeholder="Enter all 12 words separated by spaces"
                value=""
                onChange={() => {}}
                rows={3}
              />

              <div className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                />
                <label>I understand that losing my seed phrase means losing access to my account permanently</label>
              </div>

              <Button
                onClick={handleRegister}
                loading={loading}
                disabled={!confirmed}
                fullWidth
              >
                Create Account
              </Button>
            </div>
          )}
        </Card>

        <div className={styles.footer}>
          Already have an account?{' '}
          <a href="/login" className={styles.link}>
            Sign in
          </a>
        </div>
      </div>
    </main>
  );
}
