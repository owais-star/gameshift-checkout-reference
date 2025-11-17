'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  gameshiftReferenceId: string;
  gameshiftWalletAddress?: string;
}

interface Purchase {
  id: string;
  itemId?: string;
  itemName?: string;
  skuId?: string;
  skuName?: string;
  paymentId: string;
  paymentType: string;
  currencyId: string;
  amount: string;
  status: string;
  quantity: number;
  createdAt: string;
  completedAt?: string;
}

export const UserDashboard: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      // Get user info
      const userResponse = await fetch('/api/auth/me');
      if (!userResponse.ok) {
        router.push('/login');
        return;
      }
      const userData = await userResponse.json();
      setUser(userData.user);

      // Get purchases
      const purchasesResponse = await fetch('/api/purchases');
      if (purchasesResponse.ok) {
        const purchasesData = await purchasesResponse.json();
        console.log('Purchases loaded:', purchasesData.purchases);
        setPurchases(purchasesData.purchases || []);
      } else {
        console.error('Failed to fetch purchases:', purchasesResponse.status);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">My Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome back, {user.email}</p>
          </div>
          <div className="flex gap-4">
            <a
              href="/store"
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              🛒 Go to Store
            </a>
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>

        {/* User Info */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Account Information</h2>
          <div className="space-y-2">
            <div>
              <span className="font-semibold text-gray-700">Email:</span>{' '}
              <span className="text-gray-600">{user.email}</span>
            </div>
            <div>
              <span className="font-semibold text-gray-700">Gameshift Reference ID:</span>{' '}
              <span className="text-gray-600 font-mono text-sm">{user.gameshiftReferenceId}</span>
            </div>
            {user.gameshiftWalletAddress && (
              <div>
                <span className="font-semibold text-gray-700">Wallet Address:</span>{' '}
                <span className="text-gray-600 font-mono text-sm">{user.gameshiftWalletAddress}</span>
              </div>
            )}
          </div>
        </div>

        {/* Purchases */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">My Purchases</h2>
          
          {purchases.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg mb-2">No purchases yet</p>
              <a
                href="/store"
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Browse the store
              </a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Item</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Quantity</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Price</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((purchase) => (
                    <tr key={purchase.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-800">
                          {purchase.skuName || purchase.itemName || 'Item'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {purchase.skuId ? `SKU: ${purchase.skuId}` : purchase.itemId ? `Item: ${purchase.itemId}` : ''}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {purchase.paymentType === 'StorefrontPurchase' ? 'Crypto Payment' : 'Card Payment'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{purchase.quantity}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {purchase.amount} {purchase.currencyId}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            purchase.status === 'COMPLETED'
                              ? 'bg-green-100 text-green-800'
                              : purchase.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {purchase.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600 text-sm">
                        {new Date(purchase.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

