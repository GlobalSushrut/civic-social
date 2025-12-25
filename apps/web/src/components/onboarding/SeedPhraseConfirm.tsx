'use client';

import { useState, useEffect } from 'react';
import { useIdentityStore } from '@/stores/identityStore';

export default function SeedPhraseConfirm({ onNext }: { onNext: () => void }) {
  const mnemonic = useIdentityStore((state) => state.mnemonic);
  const [testIndices, setTestIndices] = useState<number[]>([]);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (mnemonic) {
      const indices: number[] = [];
      while (indices.length < 3) {
        const rand = Math.floor(Math.random() * 12);
        if (!indices.includes(rand)) indices.push(rand);
      }
      setTestIndices(indices.sort((a, b) => a - b));
    }
  }, [mnemonic]);

  const handleSubmit = () => {
    if (!mnemonic) return;

    for (const index of testIndices) {
      if (answers[index]?.toLowerCase().trim() !== mnemonic[index].toLowerCase()) {
        setError(`Word ${index + 1} is incorrect. Please try again.`);
        return;
      }
    }

    onNext();
  };

  if (!mnemonic) return null;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2">Confirm Your Seed Phrase</h1>
      <p className="text-gray-600 mb-6">
        To make sure you wrote it down correctly, please enter these words:
      </p>

      <div className="space-y-4 mb-6">
        {testIndices.map((index) => (
          <div key={index}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Word #{index + 1}
            </label>
            <input
              type="text"
              value={answers[index] || ''}
              onChange={(e) => {
                setAnswers({ ...answers, [index]: e.target.value });
                setError('');
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter word"
              autoComplete="off"
            />
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={testIndices.some((i) => !answers[i])}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
      >
        Confirm & Continue →
      </button>
    </div>
  );
}
