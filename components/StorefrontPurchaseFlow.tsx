'use client';

import React, { useState } from 'react';
import { CheckoutWebView } from './CheckoutWebView';
import { useRouter } from 'next/navigation';

interface StorefrontPurchaseFlowProps {
  skuId: string;
  skuName: string;
  price: {
    currencyId: string;
    naturalAmount: string;
  };
}

export const StorefrontPurchaseFlow: React.FC<StorefrontPurchaseFlowProps> = ({
  skuId,
  skuName,
  price,
}) => {
  const [step, setStep] = useState<'initiate' | 'checkout' | 'complete'>('initiate');
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handlePurchase = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/storefront/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          skuId,
          quantity: 1,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to initiate purchase');
      }

      const data = await response.json();
      setCheckoutUrl(data.checkoutUrl || data.consentUrl);
      setStep('checkout');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentComplete = () => {
    setStep('complete');
    // Refresh dashboard data after a delay
    setTimeout(() => {
      router.push('/dashboard');
    }, 2000);
  };

  const handlePaymentFailed = (errorMessage: string) => {
    setError(errorMessage);
    setStep('initiate');
  };

  if (step === 'complete') {
    return (
      <div className="text-center py-8">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-green-600 mb-2">Purchase Successful!</h2>
        <p className="text-gray-600">Your off-chain asset has been added to your inventory.</p>
        <p className="text-sm text-gray-500 mt-2">Redirecting to dashboard...</p>
      </div>
    );
  }

  if (step === 'checkout') {
    return (
      <CheckoutWebView
        checkoutUrl={checkoutUrl}
        onPaymentComplete={handlePaymentComplete}
        onPaymentFailed={handlePaymentFailed}
        onClose={() => setStep('initiate')}
      />
    );
  }

  return (
    <div className="p-6">
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="border rounded-lg p-6 bg-white">
          <h3 className="text-xl font-semibold mb-2 text-gray-800">{skuName}</h3>
          <div className="flex justify-between items-center mt-4">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {price.naturalAmount} {price.currencyId}
              </div>
              <div className="text-sm text-gray-500">
                {price.currencyId === 'USD' ? 'Credit Card Payment' : 'Crypto Payment'}
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handlePurchase}
          disabled={loading}
          className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
        >
          {loading ? 'Initiating Purchase...' : `Purchase with ${price.currencyId}`}
        </button>

        <p className="text-sm text-gray-500 text-center">
          {price.currencyId === 'USD'
            ? 'You will be redirected to complete the payment with your credit card'
            : 'You will be redirected to complete the payment with your crypto wallet'}
        </p>
      </div>
    </div>
  );
};
