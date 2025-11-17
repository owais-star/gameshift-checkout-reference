'use client';

import React, { useState } from 'react';
import { PaymentMethodSelector } from './PaymentMethodSelector';
import { CheckoutWebView } from './CheckoutWebView';

interface PurchaseFlowProps {
  itemId: string;
  itemName: string;
  itemPrice: {
    USDC: string;
    USD: string;
  };
}

export const PurchaseFlow: React.FC<PurchaseFlowProps> = ({
  itemId,
  itemName,
  itemPrice,
}) => {
  const [step, setStep] = useState<'select' | 'checkout' | 'complete'>('select');
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handlePaymentInitiated = (url: string) => {
    setCheckoutUrl(url);
    setStep('checkout');
    setError('');
  };

  const handlePaymentComplete = () => {
    setStep('complete');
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
        <p className="text-gray-600">Your item has been added to your inventory.</p>
        <button
          onClick={() => setStep('select')}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Buy Another Item
        </button>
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
      <PaymentMethodSelector
        itemId={itemId}
        itemName={itemName}
        itemPrice={itemPrice}
        onPaymentInitiated={handlePaymentInitiated}
        onError={setError}
      />
    </div>
  );
};

