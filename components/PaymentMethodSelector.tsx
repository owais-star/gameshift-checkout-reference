'use client';

import React, { useState } from 'react';

type PaymentMethod = 'crypto' | 'card';

interface PaymentMethodSelectorProps {
  itemId: string;
  itemName: string;
  itemPrice: {
    USDC: string;
    USD: string;
  };
  onPaymentInitiated: (checkoutUrl: string) => void;
  onError: (error: string) => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  itemId,
  itemName,
  itemPrice,
  onPaymentInitiated,
  onError,
}) => {
  const [loading, setLoading] = useState(false);

  const handlePaymentMethod = async (method: PaymentMethod) => {
    setLoading(true);
    try {
      const response = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemId,
          currencyId: method === 'crypto' ? 'USDC' : 'USD',
          paymentMethod: method,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create payment session');
      }

      const data = await response.json();
      onPaymentInitiated(data.checkoutUrl);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-800">Choose Payment Method</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => handlePaymentMethod('crypto')}
          disabled={loading}
          className="flex flex-col items-center justify-center p-6 border-2 border-blue-500 rounded-lg hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="text-2xl mb-2">₿</div>
          <div className="font-semibold text-gray-800">Pay with USDC</div>
          <div className="text-sm text-gray-600 mt-1">{itemPrice.USDC} USDC</div>
        </button>
        <button
          onClick={() => handlePaymentMethod('card')}
          disabled={loading}
          className="flex flex-col items-center justify-center p-6 border-2 border-green-500 rounded-lg hover:bg-green-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="text-2xl mb-2">💳</div>
          <div className="font-semibold text-gray-800">Pay with Card</div>
          <div className="text-sm text-gray-600 mt-1">${itemPrice.USD} USD</div>
        </button>
      </div>
      {loading && (
        <div className="text-center text-gray-600">Creating checkout session...</div>
      )}
    </div>
  );
};

