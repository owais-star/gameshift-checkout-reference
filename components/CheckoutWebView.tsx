'use client';

import React, { useEffect, useRef, useState } from 'react';

interface CheckoutWebViewProps {
  checkoutUrl: string;
  onPaymentComplete: () => void;
  onPaymentFailed: (error: string) => void;
  onClose: () => void;
}

export const CheckoutWebView: React.FC<CheckoutWebViewProps> = ({
  checkoutUrl,
  onPaymentComplete,
  onPaymentFailed,
  onClose,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isPolling, setIsPolling] = useState(true);

  useEffect(() => {
    // Listen for payment completion messages from Gameshift
    const handleMessage = (event: MessageEvent) => {
      // Verify origin for security
      if (!event.origin.includes('gameshift.dev')) {
        return;
      }

      if (event.data.type === 'payment.completed') {
        setIsPolling(false);
        onPaymentComplete();
      } else if (event.data.type === 'payment.failed') {
        setIsPolling(false);
        onPaymentFailed(event.data.message || 'Payment failed');
      }
    };

    window.addEventListener('message', handleMessage);

    // Poll for payment status via backend
    const pollInterval = setInterval(async () => {
      if (!isPolling) {
        clearInterval(pollInterval);
        return;
      }

      try {
        const response = await fetch('/api/checkout/status');
        if (!response.ok) {
          return;
        }

        const data = await response.json();

        if (data.status === 'COMPLETED') {
          setIsPolling(false);
          onPaymentComplete();
          clearInterval(pollInterval);
        } else if (data.status === 'FAILED') {
          setIsPolling(false);
          onPaymentFailed('Payment failed');
          clearInterval(pollInterval);
        }
      } catch (error) {
        console.error('Error polling payment status:', error);
      }
    }, 2000); // Poll every 2 seconds

    return () => {
      window.removeEventListener('message', handleMessage);
      clearInterval(pollInterval);
    };
  }, [checkoutUrl, onPaymentComplete, onPaymentFailed, isPolling]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold text-gray-800">Complete Your Purchase</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded hover:bg-gray-100"
          >
            ×
          </button>
        </div>
        <div className="flex-1 relative">
          <iframe
            ref={iframeRef}
            src={checkoutUrl}
            className="w-full h-full border-0"
            allow="payment"
            title="Gameshift Checkout"
          />
        </div>
      </div>
    </div>
  );
};

