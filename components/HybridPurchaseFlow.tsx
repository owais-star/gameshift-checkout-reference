'use client';

import React, { useState } from 'react';
import { CheckoutWebView } from './CheckoutWebView';
import { useRouter } from 'next/navigation';

interface HybridPurchaseFlowProps {
  // For USD payments (card)
  itemId?: string;
  itemName?: string;
  usdPrice?: string;
  
  // For USDC payments (crypto)
  skuId?: string;
  skuName?: string;
  usdcPrice?: string;
  
  // Common
  inventoryId?: string;
  inventoryName?: string;
}

export const HybridPurchaseFlow: React.FC<HybridPurchaseFlowProps> = ({
  itemId,
  itemName,
  usdPrice,
  skuId,
  skuName,
  usdcPrice,
  inventoryId,
  inventoryName,
}) => {
  const [step, setStep] = useState<'select' | 'checkout' | 'complete'>('select');
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleUSDPurchase = async () => {
    if (!itemId || !usdPrice) {
      setError('USD payment information missing');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId,
          itemName: itemName || inventoryName,
          price: usdPrice,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to initiate USD purchase');
      }

      const data = await response.json();
      setCheckoutUrl(data.checkoutUrl);
      setStep('checkout');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'USD purchase failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUSDCPurchase = async () => {
    if (!skuId) {
      setError('USDC payment information missing');
      return;
    }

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
        throw new Error(errorData.error || 'Failed to initiate USDC purchase');
      }

      const data = await response.json();
      setCheckoutUrl(data.checkoutUrl || data.consentUrl);
      setStep('checkout');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'USDC purchase failed');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentComplete = () => {
    setStep('complete');
    setTimeout(() => {
      router.push('/dashboard');
    }, 2000);
  };

  const handlePaymentFailed = (errorMessage: string) => {
    setError(errorMessage);
    setStep('select');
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
        onClose={() => setStep('select')}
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
          <h3 className="text-xl font-semibold mb-2 text-gray-800">
            {itemName || skuName || inventoryName || 'Item'}
          </h3>
          <div className="mb-4">
            <div className="text-2xl font-bold text-blue-600">
              {usdPrice || usdcPrice || '0.1'}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {itemId && usdPrice && (
            <button
              onClick={handleUSDPurchase}
              disabled={loading}
              className="w-full px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
            >
              {loading ? 'Processing...' : `💳 Pay ${usdPrice} USD (Card)`}
            </button>
          )}
          
          {skuId && usdcPrice && (
            <button
              onClick={handleUSDCPurchase}
              disabled={loading}
              className="w-full px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
            >
              {loading ? 'Processing...' : `₿ Pay ${usdcPrice} USDC (Crypto)`}
            </button>
          )}
        </div>

        <p className="text-sm text-gray-500 text-center">
          Choose your preferred payment method above
        </p>
      </div>
    </div>
  );
};

