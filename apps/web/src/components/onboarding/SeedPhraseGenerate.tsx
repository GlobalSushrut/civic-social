'use client';

import { useState } from 'react';
import { useIdentityStore } from '@/stores/identityStore';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Checkbox } from '@/components/ui/Checkbox';

export default function SeedPhraseGenerate({ onNext }: { onNext: () => void }) {
  const [mnemonic, setMnemonic] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const generateIdentity = useIdentityStore((state) => state.generateIdentity);

  const handleGenerate = () => {
    const { mnemonic: words } = generateIdentity();
    setMnemonic(words);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(mnemonic.join(' '));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container-md animate-slide-up">
      <div className="card p-8 md:p-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Create Your Identity</h1>
          <p className="text-secondary text-lg">
            Your identity is secured by a 12-word recovery phrase.
            <br className="hidden md:block" />
            Write it down and store it safely.
          </p>
        </div>

        {mnemonic.length === 0 ? (
          <div className="space-y-6">
            <div className="bg-secondary rounded-xl p-6">
              <div className="flex gap-4 mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-primary-light rounded-full flex items-center justify-center">
                  <span className="text-xl">🔐</span>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Non-Custodial</h3>
                  <p className="text-sm text-secondary">You own your identity. No one else can access it.</p>
                </div>
              </div>
              <div className="flex gap-4 mb-4">
                <div className="flex-shrink-0 w-10 h-10 bg-primary-light rounded-full flex items-center justify-center">
                  <span className="text-xl">🌍</span>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Universal</h3>
                  <p className="text-sm text-secondary">Works everywhere, from rural villages to tech hubs.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-primary-light rounded-full flex items-center justify-center">
                  <span className="text-xl">💪</span>
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Stronger Than Passport</h3>
                  <p className="text-sm text-secondary">Cryptographic security with biometric binding.</p>
                </div>
              </div>
            </div>
            
            <Button
              onClick={handleGenerate}
              size="lg"
              fullWidth
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            >
              Generate Recovery Phrase
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Warning */}
            <div className="bg-warning/10 border-2 border-warning/30 rounded-xl p-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-warning/20 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-warning mb-2">Critical: Write This Down!</h3>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li>✓ Write on paper and store in a safe place</li>
                    <li>✓ Never share with anyone</li>
                    <li>✓ You'll need this to recover your account</li>
                    <li>✗ Don't take screenshots or save digitally</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Seed Phrase Grid */}
            <div className="bg-gray-50 rounded-xl p-6 border-2 border-dashed border-gray-300">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {mnemonic.map((word, index) => (
                  <div
                    key={index}
                    className="bg-white p-4 rounded-lg border border-gray-200 flex items-center gap-3 hover:border-primary transition-colors"
                  >
                    <span className="text-gray-400 text-sm font-mono font-semibold w-6">{index + 1}</span>
                    <span className="font-semibold text-lg">{word}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Confirmation Checkbox */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <Checkbox
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                label="I have written down my recovery phrase and stored it in a safe place. I understand that I cannot recover my account without it."
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleCopy}
                variant="secondary"
                className="flex-1"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                }
              >
                {copied ? '✓ Copied!' : 'Copy to Clipboard'}
              </Button>
              <Button
                onClick={onNext}
                disabled={!confirmed}
                className="flex-1"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                }
                iconPosition="right"
              >
                Continue
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
