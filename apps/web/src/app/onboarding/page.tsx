'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import SeedPhraseGenerate from '@/components/onboarding/SeedPhraseGenerate';
import SeedPhraseConfirm from '@/components/onboarding/SeedPhraseConfirm';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const router = useRouter();

  const handleComplete = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>
              1
            </div>
            <div className="w-16 h-1 bg-gray-300"></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>
              2
            </div>
            <div className="w-16 h-1 bg-gray-300"></div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-300'}`}>
              3
            </div>
          </div>
        </div>

        {step === 1 && <SeedPhraseGenerate onNext={() => setStep(2)} />}
        {step === 2 && <SeedPhraseConfirm onNext={() => setStep(3)} />}
        {step === 3 && (
          <div className="max-w-2xl mx-auto p-6 text-center">
            <div className="text-6xl mb-4">✓</div>
            <h1 className="text-3xl font-bold mb-2">Identity Created!</h1>
            <p className="text-gray-600 mb-6">
              Your non-custodial identity is ready. You can now create or join groups.
            </p>
            <button
              onClick={handleComplete}
              className="bg-blue-600 text-white py-3 px-8 rounded-lg font-medium hover:bg-blue-700"
            >
              Get Started →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
